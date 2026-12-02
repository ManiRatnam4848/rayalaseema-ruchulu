import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { buildBuiltInSiteData, mapLiveRows, type SiteData } from '../data/siteData';
import { supabase } from '../lib/supabase';

interface SiteDataContextValue extends SiteData {
  /** Re-fetch live data (used by the admin panel after saving). */
  refresh: () => Promise<void>;
}

const BUILT_IN = buildBuiltInSiteData();

const SiteDataContext = createContext<SiteDataContextValue>({
  ...BUILT_IN,
  refresh: async () => {},
});

const MENU_COLUMNS =
  'id, category_id, name, subcategory, description, price, variants, image_url, image_focus, spice_level, dietary, is_vegetarian, origin_note, is_special, special_order, is_available, sort_order';

/** Loads the live site data. Resolves to null on any failure (caller keeps the built-in copy). */
export async function fetchLiveSiteData(): Promise<SiteData | null> {
  if (!supabase) return null;
  try {
    const [categories, menuItems, settings, hours, closures] = await Promise.all([
      supabase.from('categories').select('id, label, short_label, sort_order'),
      supabase.from('menu_items').select(MENU_COLUMNS).eq('is_published', true),
      supabase
        .from('restaurant_settings')
        .select(
          'name, tagline, address, maps_url, map_embed_query, phone, email, order_online_url, facebook_url, instagram_url, hours_summary'
        )
        .eq('id', 1)
        .single(),
      supabase.from('opening_hours').select('weekday, opens_at, closes_at'),
      supabase.from('special_closures').select('closure_date, note'),
    ]);
    const firstError = [categories, menuItems, settings, hours, closures].find((r) => r.error)?.error;
    if (firstError) throw firstError;
    return mapLiveRows({
      categories: categories.data ?? [],
      menuItems: menuItems.data ?? [],
      settings: settings.data,
      hours: hours.data ?? [],
      closures: closures.data ?? [],
    });
  } catch (error) {
    console.warn('Using the built-in menu: live data could not be loaded.', error);
    return null;
  }
}

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(BUILT_IN);

  const refresh = useCallback(async () => {
    const live = await fetchLiveSiteData();
    if (live) setData(live);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ ...data, refresh }), [data, refresh]);
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteDataContextValue {
  return useContext(SiteDataContext);
}
