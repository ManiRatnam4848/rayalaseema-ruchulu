/**
 * Everything the admin panel reads and writes. All calls go through the signed-in
 * user's session; the database's security rules make sure only admins succeed.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { supabase } from '../lib/supabase';

export function db(): SupabaseClient {
  if (!supabase) throw new Error('The database is not connected.');
  return supabase;
}

const money = z.union([z.number(), z.string()]).transform(Number);

export const SPICE_LEVELS = ['Mild', 'Medium', 'Rayalaseema Fiery', 'Chef Signature'] as const;
export const DIETARY = ['Veg', 'Non-Veg', 'Seafood', 'Egg'] as const;
export const CATERING_STATUSES = ['new', 'contacted', 'booked', 'declined'] as const;
export type CateringStatus = (typeof CATERING_STATUSES)[number];

export const adminDishSchema = z.object({
  id: z.string(),
  category_id: z.string(),
  name: z.string(),
  subcategory: z.string(),
  description: z.string(),
  price: money,
  variants: z.array(z.object({ label: z.string(), price: money })),
  image_url: z.string(),
  image_focus: z.string().nullable(),
  spice_level: z.enum(SPICE_LEVELS).nullable(),
  dietary: z.enum(DIETARY).nullable(),
  is_vegetarian: z.boolean().nullable(),
  origin_note: z.string().nullable(),
  is_special: z.boolean(),
  special_order: z.number().nullable(),
  is_available: z.boolean(),
  is_published: z.boolean(),
  sort_order: z.number(),
});
export type AdminDish = z.infer<typeof adminDishSchema>;

export const adminCategorySchema = z.object({
  id: z.string(),
  short_label: z.string(),
  sort_order: z.number(),
});
export type AdminCategory = z.infer<typeof adminCategorySchema>;

export const cateringSchema = z.object({
  id: z.string(),
  created_at: z.string(),
  name: z.string(),
  contact: z.string(),
  event_date: z.string(),
  guest_count: z.number(),
  preference: z.string(),
  notes: z.string(),
  status: z.enum(CATERING_STATUSES),
  admin_note: z.string(),
  email_sent: z.boolean(),
});
export type CateringRequest = z.infer<typeof cateringSchema>;

export const settingsSchema = z.object({
  name: z.string(),
  tagline: z.string(),
  address: z.string(),
  maps_url: z.string(),
  map_embed_query: z.string(),
  phone: z.string(),
  email: z.string(),
  order_online_url: z.string(),
  facebook_url: z.string(),
  instagram_url: z.string(),
  hours_summary: z.string(),
});
export type Settings = z.infer<typeof settingsSchema>;

export const hoursSchema = z.object({
  weekday: z.number(),
  opens_at: z.string().nullable(),
  closes_at: z.string().nullable(),
});
export type HoursRow = z.infer<typeof hoursSchema>;

export const closureSchema = z.object({
  id: z.string(),
  closure_date: z.string(),
  note: z.string(),
});
export type Closure = z.infer<typeof closureSchema>;

/** Turns a Supabase error into a sentence an owner can act on. */
export function friendlyError(error: unknown): string {
  const message =
    typeof error === 'object' && error !== null && 'message' in error ? String((error as { message: unknown }).message) : String(error);
  if (/row-level security|permission denied/i.test(message)) return 'You do not have permission to do that. Please sign in again.';
  if (/check constraint/i.test(message)) return 'One of the values is not allowed (for example a negative price, or closing before opening).';
  if (/duplicate key/i.test(message)) return 'That already exists.';
  if (/Failed to fetch|NetworkError/i.test(message)) return 'Could not reach the database. Check your internet connection.';
  return message;
}

async function run<T>(promise: PromiseLike<{ data: T | null; error: unknown }>): Promise<T> {
  const { data, error } = await promise;
  if (error) throw new Error(friendlyError(error));
  return data as T;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function checkIsAdmin(): Promise<boolean> {
  const result = await run(db().rpc('is_admin'));
  return result === true;
}

// ---------------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------------

export async function loadMenu(): Promise<{ dishes: AdminDish[]; categories: AdminCategory[] }> {
  const [dishes, categories] = await Promise.all([
    run(db().from('menu_items').select('*').order('category_id').order('sort_order')),
    run(db().from('categories').select('id, short_label, sort_order').order('sort_order')),
  ]);
  return {
    dishes: z.array(adminDishSchema).parse(dishes),
    categories: z.array(adminCategorySchema).parse(categories),
  };
}

export type DishPatch = Partial<Omit<AdminDish, 'id'>>;

export async function updateDish(id: string, patch: DishPatch): Promise<void> {
  await run(db().from('menu_items').update(patch).eq('id', id).select('id').single());
}

export async function createDish(dish: Omit<AdminDish, 'sort_order'> & { sort_order?: number }): Promise<void> {
  await run(db().from('menu_items').insert(dish).select('id').single());
}

export async function deleteDish(id: string): Promise<void> {
  await run(db().from('menu_items').delete().eq('id', id).select('id').single());
}

/** Saves the wheel order for all specials (1, 2, 3…). */
export async function saveSpecialsOrder(orderedIds: string[]): Promise<void> {
  await Promise.all(
    orderedIds.map((id, index) =>
      run(db().from('menu_items').update({ special_order: index + 1 }).eq('id', id).select('id').single())
    )
  );
}

/** Makes a URL-safe id from a dish name, e.g. "Gongura Chicken" → "gongura-chicken-k3f9". */
export function makeDishId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${slug || 'dish'}-${suffix}`;
}

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** Checks a photo before upload. Returns an error sentence, or null if it is fine. */
export function checkPhoto(file: { type: string; size: number }): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return 'Please choose a JPG, PNG or WebP photo.';
  if (file.size > MAX_PHOTO_BYTES) return 'That photo is larger than 5 MB. Please use a smaller one.';
  return null;
}

/** Uploads a dish photo and returns its public URL. */
export async function uploadDishPhoto(dishId: string, file: File): Promise<string> {
  const problem = checkPhoto(file);
  if (problem) throw new Error(problem);
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${dishId}/${Date.now()}.${ext}`;
  const { error } = await db().storage.from('dish-photos').upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(friendlyError(error));
  return db().storage.from('dish-photos').getPublicUrl(path).data.publicUrl;
}

// ---------------------------------------------------------------------------
// Hours, closures, settings
// ---------------------------------------------------------------------------

export async function loadHoursAndClosures(): Promise<{ hours: HoursRow[]; closures: Closure[] }> {
  const [hours, closures] = await Promise.all([
    run(db().from('opening_hours').select('weekday, opens_at, closes_at').order('weekday')),
    run(db().from('special_closures').select('id, closure_date, note').order('closure_date')),
  ]);
  return { hours: z.array(hoursSchema).parse(hours), closures: z.array(closureSchema).parse(closures) };
}

export async function saveHours(rows: HoursRow[]): Promise<void> {
  await run(db().from('opening_hours').upsert(rows, { onConflict: 'weekday' }).select('weekday'));
}

export async function addClosure(closureDate: string, note: string): Promise<void> {
  await run(db().from('special_closures').insert({ closure_date: closureDate, note }).select('id').single());
}

export async function removeClosure(id: string): Promise<void> {
  await run(db().from('special_closures').delete().eq('id', id).select('id').single());
}

export async function loadSettings(): Promise<Settings> {
  const row = await run(db().from('restaurant_settings').select('*').eq('id', 1).single());
  return settingsSchema.parse(row);
}

export async function saveSettings(settings: Settings): Promise<void> {
  await run(db().from('restaurant_settings').update(settings).eq('id', 1).select('id').single());
}

// ---------------------------------------------------------------------------
// Catering
// ---------------------------------------------------------------------------

export async function loadCatering(): Promise<CateringRequest[]> {
  const rows = await run(
    db()
      .from('catering_inquiries')
      .select('id, created_at, name, contact, event_date, guest_count, preference, notes, status, admin_note, email_sent')
      .order('created_at', { ascending: false })
      .limit(500)
  );
  return z.array(cateringSchema).parse(rows);
}

export async function updateCatering(id: string, patch: { status?: CateringStatus; admin_note?: string }): Promise<void> {
  await run(db().from('catering_inquiries').update(patch).eq('id', id).select('id').single());
}
