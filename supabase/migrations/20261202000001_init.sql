-- Rayalaseema Ruchulu: core schema.
-- Public visitors can READ the menu, hours and contact details.
-- Only signed-in admins (rows in public.admin_users) can CHANGE anything.
-- Catering requests are written by the submit-catering Edge Function (service role),
-- never directly by visitors.

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- True when the current signed-in user is an admin.
-- security definer so it can read admin_users without recursive RLS checks.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "admins can see the admin list"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

-- Admins are added by the project owner in the Supabase dashboard / SQL editor only.

-- ---------------------------------------------------------------------------
-- Shared helper: keep updated_at fresh
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Menu
-- ---------------------------------------------------------------------------
create table public.categories (
  id          text primary key check (id ~ '^[a-z0-9-]+$'),
  label       text not null check (length(label) between 1 and 60),
  short_label text not null check (length(short_label) between 1 and 60),
  sort_order  integer not null default 0
);

create table public.menu_items (
  id            text primary key check (id ~ '^[a-z0-9-]+$'),
  category_id   text not null references public.categories (id) on update cascade,
  name          text not null check (length(name) between 1 and 120),
  subcategory   text not null default '' check (length(subcategory) <= 80),
  description   text not null default '' check (length(description) <= 600),
  price         numeric(8, 2) not null check (price >= 0 and price < 10000),
  -- [{ "label": "Regular", "price": 13.99 }, ...]
  variants      jsonb not null default '[]'::jsonb check (jsonb_typeof(variants) = 'array'),
  image_url     text not null default '',
  image_focus   text,
  spice_level   text check (spice_level in ('Mild', 'Medium', 'Rayalaseema Fiery', 'Chef Signature')),
  dietary       text check (dietary in ('Veg', 'Non-Veg', 'Seafood', 'Egg')),
  is_vegetarian boolean,
  origin_note   text,
  -- Rayalaseema Specials wheel: is_special + its position on the wheel
  is_special    boolean not null default false,
  special_order integer,
  -- "Sold out today": shown but cannot be added
  is_available  boolean not null default true,
  -- Hidden from the public site entirely
  is_published  boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index menu_items_category_idx on public.menu_items (category_id, sort_order);
create index menu_items_special_idx on public.menu_items (special_order) where is_special;

create trigger menu_items_touch
  before update on public.menu_items
  for each row execute function public.touch_updated_at();

alter table public.categories enable row level security;
alter table public.menu_items enable row level security;

create policy "anyone can read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "admins manage categories"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "anyone can read published dishes"
  on public.menu_items for select
  to anon, authenticated
  using (is_published or public.is_admin());

create policy "admins manage dishes"
  on public.menu_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Restaurant details, opening hours, holiday closures
-- ---------------------------------------------------------------------------
create table public.restaurant_settings (
  id               integer primary key default 1 check (id = 1),
  name             text not null,
  tagline          text not null default '',
  address          text not null,
  maps_url         text not null default '',
  map_embed_query  text not null default '',
  phone            text not null,
  email            text not null,
  order_online_url text not null default '',
  facebook_url     text not null default '',
  instagram_url    text not null default '',
  -- One-line hours summary for the landing info strip
  hours_summary    text not null default '',
  updated_at       timestamptz not null default now()
);

create trigger restaurant_settings_touch
  before update on public.restaurant_settings
  for each row execute function public.touch_updated_at();

-- weekday: 0 = Sunday … 6 = Saturday. opens_at/closes_at null = closed all day.
create table public.opening_hours (
  weekday   smallint primary key check (weekday between 0 and 6),
  opens_at  time,
  closes_at time,
  check ((opens_at is null) = (closes_at is null)),
  check (opens_at is null or opens_at < closes_at)
);

create table public.special_closures (
  id           uuid primary key default gen_random_uuid(),
  closure_date date not null unique,
  note         text not null default '' check (length(note) <= 160),
  created_at   timestamptz not null default now()
);

alter table public.restaurant_settings enable row level security;
alter table public.opening_hours enable row level security;
alter table public.special_closures enable row level security;

create policy "anyone can read restaurant settings"
  on public.restaurant_settings for select to anon, authenticated using (true);
create policy "admins update restaurant settings"
  on public.restaurant_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "anyone can read opening hours"
  on public.opening_hours for select to anon, authenticated using (true);
create policy "admins manage opening hours"
  on public.opening_hours for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "anyone can read closures"
  on public.special_closures for select to anon, authenticated using (true);
create policy "admins manage closures"
  on public.special_closures for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Catering requests (written only by the submit-catering Edge Function)
-- ---------------------------------------------------------------------------
create table public.catering_inquiries (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (length(name) between 1 and 100),
  contact     text not null check (length(contact) between 3 and 120),
  event_date  date not null,
  guest_count integer not null check (guest_count between 1 and 5000),
  preference  text not null check (preference in ('Mixed (Veg & Non-Veg)', 'Vegetarian Feast', 'Non-Veg Royal Spread')),
  notes       text not null default '' check (length(notes) <= 2000),
  status      text not null default 'new' check (status in ('new', 'contacted', 'booked', 'declined')),
  admin_note  text not null default '' check (length(admin_note) <= 2000),
  email_sent  boolean not null default false
);

create index catering_inquiries_created_idx on public.catering_inquiries (created_at desc);

alter table public.catering_inquiries enable row level security;

-- No anon policies at all: visitors cannot read or write this table directly.
create policy "admins read catering requests"
  on public.catering_inquiries for select to authenticated using (public.is_admin());
create policy "admins update catering requests"
  on public.catering_inquiries for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admins delete catering requests"
  on public.catering_inquiries for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Dish photos (public bucket; only admins upload / replace / delete)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dish-photos', 'dish-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Admins must be able to see objects for uploads/replacements (upsert) to work.
-- The public can still view photos through the bucket's public URLs.
create policy "admins list dish photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'dish-photos' and public.is_admin());
create policy "admins upload dish photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'dish-photos' and public.is_admin());
create policy "admins replace dish photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'dish-photos' and public.is_admin())
  with check (bucket_id = 'dish-photos' and public.is_admin());
create policy "admins delete dish photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'dish-photos' and public.is_admin());
