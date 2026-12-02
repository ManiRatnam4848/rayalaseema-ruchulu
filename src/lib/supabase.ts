import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase client for the browser. Uses only the public "anon" key, which is safe
 * to ship: Row Level Security decides what it may read or change.
 * Returns null when the site is built without Supabase settings (it then runs
 * entirely on the built-in menu).
 */
const url = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey, { auth: { persistSession: true } }) : null;

export const isSupabaseConfigured = supabase !== null;
