/**
 * Everything the public site shows that the owner can change from the admin panel:
 * menu, specials, restaurant details, opening hours and holiday closures.
 *
 * The site starts with the BUILT-IN copy (instant, works offline / if the database
 * is paused) and swaps in the LIVE copy from Supabase once it loads.
 */
import { z } from 'zod';
import type { CategoryId, MenuItem, SpiceLevel, WheelSpecialCard } from '../types/menu';
import { CATEGORIES, MENU_ITEMS, WHEEL_CARDS } from './menuData';
import { RESTAURANT_INFO } from './restaurantInfo';

export const SPECIALS_CATEGORY_ID = 'rayalaseema-specials';
export const RESTAURANT_TIME_ZONE = 'America/Chicago';
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Display order for the hours table: Monday first. */
const DISPLAY_WEEK = [1, 2, 3, 4, 5, 6, 0];

export interface Category {
  id: CategoryId;
  label: string;
  shortLabel: string;
}

/** Opening time range in 24h "HH:MM". null in the weekly array = closed all day. */
export interface DayHours {
  opens: string;
  closes: string;
}

export interface SpecialClosure {
  date: string; // YYYY-MM-DD (restaurant local date)
  note: string;
}

export interface RestaurantDetails {
  name: string;
  tagline: string;
  address: string;
  mapsUrl: string;
  mapEmbedQuery: string;
  phone: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  orderOnlineUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  /** One-line summary for the landing info strip. */
  hours: string;
}

export interface SiteData {
  source: 'built-in' | 'live';
  categories: Category[];
  menuItems: MenuItem[];
  wheelCards: WheelSpecialCard[];
  info: RestaurantDetails;
  /** Index 0 = Sunday … 6 = Saturday. */
  weeklyHours: (DayHours | null)[];
  closures: SpecialClosure[];
}

// ---------------------------------------------------------------------------
// Small formatting helpers
// ---------------------------------------------------------------------------

export function phoneToHref(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const withCountry = digits.length === 10 ? `1${digits}` : digits;
  return `tel:+${withCountry}`;
}

/** "08:00" → "8:00 AM", "22:30" → "10:30 PM". */
export function formatClock(hhmm: string, compact = false): string {
  const [hStr, mStr = '00'] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  if (compact && mStr === '00') return `${h12} ${suffix}`;
  return `${h12}:${mStr} ${suffix}`;
}

function sameHours(a: DayHours | null, b: DayHours | null): boolean {
  if (a === null || b === null) return a === b;
  return a.opens === b.opens && a.closes === b.closes;
}

/** Groups consecutive days with the same hours: "Tue – Thu  11:00 AM – 10:00 PM". */
export function buildHoursTable(weeklyHours: (DayHours | null)[]): { days: string; hours: string }[] {
  const rows: { days: string; hours: string }[] = [];
  let start = 0;
  while (start < DISPLAY_WEEK.length) {
    let end = start;
    while (
      end + 1 < DISPLAY_WEEK.length &&
      sameHours(weeklyHours[DISPLAY_WEEK[end + 1]] ?? null, weeklyHours[DISPLAY_WEEK[start]] ?? null)
    ) {
      end += 1;
    }
    const first = WEEKDAY_NAMES[DISPLAY_WEEK[start]];
    const last = WEEKDAY_NAMES[DISPLAY_WEEK[end]];
    const hours = weeklyHours[DISPLAY_WEEK[start]] ?? null;
    rows.push({
      days: start === end ? first : `${first.slice(0, 3)} – ${last.slice(0, 3)}`,
      hours: hours ? `${formatClock(hours.opens)} – ${formatClock(hours.closes)}` : 'Closed',
    });
    start = end + 1;
  }
  return rows;
}

/** Restaurant-local weekday (0 = Sunday) and date "YYYY-MM-DD" for a moment in time. */
export function restaurantLocalDay(now: Date): { weekday: number; date: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: RESTAURANT_TIME_ZONE,
      weekday: 'long',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    const weekday = WEEKDAY_NAMES.indexOf(get('weekday'));
    if (weekday >= 0) {
      return { weekday, date: `${get('year')}-${get('month')}-${get('day')}` };
    }
  } catch {
    // Fall through to the visitor's local time.
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    weekday: now.getDay(),
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
  };
}

/** "Open today 11 AM – 10 PM", "Closed today (Monday)" or "Closed today (Christmas Day)". */
export function getTodayHoursLabel(data: Pick<SiteData, 'weeklyHours' | 'closures'>, now = new Date()): string {
  const { weekday, date } = restaurantLocalDay(now);
  const closure = data.closures.find((c) => c.date === date);
  if (closure) return `Closed today${closure.note ? ` (${closure.note})` : ''}`;
  const hours = data.weeklyHours[weekday] ?? null;
  return hours
    ? `Open today ${formatClock(hours.opens, true)} – ${formatClock(hours.closes, true)}`
    : `Closed today (${WEEKDAY_NAMES[weekday]})`;
}

/** Upcoming closures from today on, soonest first (for notices). */
export function upcomingClosures(closures: SpecialClosure[], now = new Date(), limit = 3): SpecialClosure[] {
  const { date } = restaurantLocalDay(now);
  return closures
    .filter((c) => c.date >= date)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Menu helpers
// ---------------------------------------------------------------------------

/** Dishes shown under a category. Specials appear in the Specials category too. */
export function itemsInCategory(items: MenuItem[], categoryId: CategoryId): MenuItem[] {
  if (categoryId === SPECIALS_CATEGORY_ID) {
    return items.filter((item) => item.category === SPECIALS_CATEGORY_ID || item.isSpecial);
  }
  return items.filter((item) => item.category === categoryId);
}

// ---------------------------------------------------------------------------
// Built-in fallback (the menu the site shipped with)
// ---------------------------------------------------------------------------

const BUILT_IN_HOURS: (DayHours | null)[] = [
  { opens: '08:00', closes: '22:00' },
  null,
  { opens: '11:00', closes: '22:00' },
  { opens: '11:00', closes: '22:00' },
  { opens: '11:00', closes: '22:00' },
  { opens: '11:00', closes: '22:30' },
  { opens: '08:00', closes: '22:30' },
];

export function buildBuiltInSiteData(): SiteData {
  const specialIds = new Set(WHEEL_CARDS.map((card) => card.menuItemId));
  return {
    source: 'built-in',
    categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label, shortLabel: c.shortLabel })),
    menuItems: MENU_ITEMS.map((item) => ({
      ...item,
      isSpecial: specialIds.has(item.id),
      isAvailable: true,
    })),
    wheelCards: WHEEL_CARDS,
    info: {
      name: RESTAURANT_INFO.name,
      tagline: RESTAURANT_INFO.tagline,
      address: RESTAURANT_INFO.address,
      mapsUrl: RESTAURANT_INFO.mapsUrl,
      mapEmbedQuery: RESTAURANT_INFO.mapEmbedQuery,
      phone: RESTAURANT_INFO.phone,
      phoneHref: RESTAURANT_INFO.phoneHref,
      email: RESTAURANT_INFO.email,
      emailHref: RESTAURANT_INFO.emailHref,
      orderOnlineUrl: RESTAURANT_INFO.orderOnlineUrl,
      facebookUrl: RESTAURANT_INFO.facebookUrl,
      instagramUrl: RESTAURANT_INFO.instagramUrl,
      hours: RESTAURANT_INFO.hours,
    },
    weeklyHours: BUILT_IN_HOURS,
    closures: [],
  };
}

// ---------------------------------------------------------------------------
// Live data from Supabase: validate every row, then map to site shapes
// ---------------------------------------------------------------------------

const spiceLevelSchema = z.enum(['Mild', 'Medium', 'Rayalaseema Fiery', 'Chef Signature']);
const timeSchema = z
  .string()
  .regex(/^\d{2}:\d{2}(:\d{2})?$/)
  .transform((t) => t.slice(0, 5));

export const categoryRowSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  short_label: z.string(),
  sort_order: z.number(),
});

export const menuItemRowSchema = z.object({
  id: z.string().min(1),
  category_id: z.string().min(1),
  name: z.string().min(1),
  subcategory: z.string(),
  description: z.string(),
  price: z.union([z.number(), z.string()]).transform(Number).pipe(z.number().nonnegative()),
  variants: z.array(z.object({ label: z.string(), price: z.union([z.number(), z.string()]).transform(Number) })),
  image_url: z.string(),
  image_focus: z.string().nullable(),
  spice_level: spiceLevelSchema.nullable(),
  dietary: z.enum(['Veg', 'Non-Veg', 'Seafood', 'Egg']).nullable(),
  is_vegetarian: z.boolean().nullable(),
  origin_note: z.string().nullable(),
  is_special: z.boolean(),
  special_order: z.number().nullable(),
  is_available: z.boolean(),
  sort_order: z.number(),
});

export const settingsRowSchema = z.object({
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

export const hoursRowSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  opens_at: timeSchema.nullable(),
  closes_at: timeSchema.nullable(),
});

export const closureRowSchema = z.object({
  closure_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string(),
});

export interface LiveRows {
  categories: unknown[];
  menuItems: unknown[];
  settings: unknown;
  hours: unknown[];
  closures: unknown[];
}

/**
 * Turns raw database rows into SiteData. Throws if anything is malformed,
 * so the caller can keep showing the built-in copy instead.
 */
export function mapLiveRows(rows: LiveRows): SiteData {
  const categoryRows = z.array(categoryRowSchema).parse(rows.categories);
  const itemRows = z.array(menuItemRowSchema).parse(rows.menuItems);
  const settings = settingsRowSchema.parse(rows.settings);
  const hourRows = z.array(hoursRowSchema).parse(rows.hours);
  const closureRows = z.array(closureRowSchema).parse(rows.closures);

  if (itemRows.length === 0) throw new Error('Live menu is empty');

  const categories: Category[] = [...categoryRows]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((c) => ({ id: c.id as CategoryId, label: c.label, shortLabel: c.short_label }));
  const categoryLabel = new Map(categories.map((c) => [c.id, c.shortLabel]));

  const sortedRows = [...itemRows].sort((a, b) => a.sort_order - b.sort_order);
  const menuItems: MenuItem[] = sortedRows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category_id as CategoryId,
    categoryLabel: categoryLabel.get(row.category_id as CategoryId) ?? row.category_id,
    subcategory: row.subcategory,
    description: row.description,
    price: row.price,
    variants: row.variants.length > 0 ? row.variants : undefined,
    image: row.image_url,
    spiceLevel: row.spice_level ?? undefined,
    dietary: row.dietary ?? undefined,
    isVegetarian: row.is_vegetarian ?? undefined,
    originNote: row.origin_note ?? undefined,
    isSpecial: row.is_special,
    isAvailable: row.is_available,
  }));

  const wheelCards: WheelSpecialCard[] = sortedRows
    .filter((row) => row.is_special)
    .sort((a, b) => (a.special_order ?? 999) - (b.special_order ?? 999))
    .map((row) => ({
      id: `wheel-${row.id}`,
      menuItemId: row.id,
      name: row.name,
      categoryLabel: 'Rayalaseema Special',
      price: row.price,
      description: row.description,
      spiceLevel: (row.spice_level ?? 'Medium') as SpiceLevel,
      image: row.image_url,
      imageFocus: row.image_focus ?? undefined,
    }));

  const weeklyHours: (DayHours | null)[] = Array.from({ length: 7 }, () => null);
  for (const h of hourRows) {
    weeklyHours[h.weekday] = h.opens_at && h.closes_at ? { opens: h.opens_at, closes: h.closes_at } : null;
  }

  return {
    source: 'live',
    categories,
    menuItems,
    wheelCards,
    info: {
      name: settings.name,
      tagline: settings.tagline,
      address: settings.address,
      mapsUrl: settings.maps_url,
      mapEmbedQuery: settings.map_embed_query || settings.address,
      phone: settings.phone,
      phoneHref: phoneToHref(settings.phone),
      email: settings.email,
      emailHref: `mailto:${settings.email}`,
      orderOnlineUrl: settings.order_online_url,
      facebookUrl: settings.facebook_url,
      instagramUrl: settings.instagram_url,
      hours: settings.hours_summary,
    },
    weeklyHours,
    closures: closureRows.map((c) => ({ date: c.closure_date, note: c.note })),
  };
}
