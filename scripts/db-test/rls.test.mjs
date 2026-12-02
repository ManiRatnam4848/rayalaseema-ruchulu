/**
 * Runs the real migration + seed in an in-memory Postgres (PGlite) with small
 * stand-ins for Supabase's auth/storage schemas and roles, then checks that the
 * Row Level Security rules allow and block exactly what they should.
 *
 *   PGLITE_PATH=<path to @electric-sql/pglite> node --test scripts/db-test/rls.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const pglitePath = process.env.PGLITE_PATH;
if (!pglitePath) throw new Error('Set PGLITE_PATH to the @electric-sql/pglite package folder');
const { PGlite } = await import(pathToFileURL(resolve(pglitePath, 'dist/index.js')).href);

const ADMIN = '00000000-0000-0000-0000-00000000a001';
const STRANGER = '00000000-0000-0000-0000-00000000b002';

// Minimal stand-ins for what Supabase provides before our migration runs.
const SUPABASE_STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(),
    bucket_id text references storage.buckets(id), name text);
  alter table storage.objects enable row level security;
  grant usage on schema public, storage to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  grant all on storage.objects to anon, authenticated, service_role;
`;

let db;

before(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STUBS);
  await db.exec(readFileSync(resolve(root, 'supabase/migrations/20261202000001_init.sql'), 'utf8'));
  await db.exec(readFileSync(resolve(root, 'supabase/seed.sql'), 'utf8'));
  await db.exec(`insert into auth.users (id) values ('${ADMIN}'), ('${STRANGER}');
                 insert into public.admin_users (user_id) values ('${ADMIN}');`);
});

after(async () => db?.close());

/** Run SQL as a given Supabase role (and user id), inside a rolled-back transaction. */
async function as(role, userId, sql) {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}`);
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? '']);
    const result = await tx.query(sql);
    await tx.rollback();
    return result;
  });
}

const rejects = (promise) => assert.rejects(promise, /row-level security|permission denied/);

test('seed loaded the full menu, 15 ordered specials, settings and 7 days of hours', async () => {
  const { rows } = await db.query(`select
    (select count(*)::int from public.menu_items) as dishes,
    (select count(*)::int from public.menu_items where is_special) as specials,
    (select array_agg(special_order order by special_order) from public.menu_items where is_special) as orders,
    (select count(*)::int from public.categories) as categories,
    (select phone from public.restaurant_settings) as phone,
    (select count(*)::int from public.opening_hours) as days,
    (select count(*)::int from public.opening_hours where opens_at is null) as closed_days`);
  const r = rows[0];
  assert.equal(r.dishes, 111);
  assert.equal(r.specials, 15);
  assert.deepEqual(r.orders, Array.from({ length: 15 }, (_, i) => i + 1));
  assert.equal(r.categories, 7);
  assert.equal(r.phone, '(972) 704-3192');
  assert.equal(r.days, 7);
  assert.equal(r.closed_days, 1);
});

test('visitors can read the menu, settings and hours', async () => {
  const { rows } = await as('anon', null, `select
    (select count(*)::int from public.menu_items) as dishes,
    (select count(*)::int from public.restaurant_settings) as settings,
    (select count(*)::int from public.opening_hours) as hours`);
  assert.deepEqual(rows[0], { dishes: 111, settings: 1, hours: 7 });
});

test('visitors cannot see unpublished dishes; admins can', async () => {
  await db.exec(`update public.menu_items set is_published = false where id = 'spec-ragi-natukodi'`);
  try {
    const anon = await as('anon', null, `select count(*)::int as c from public.menu_items where id = 'spec-ragi-natukodi'`);
    assert.equal(anon.rows[0].c, 0);
    const admin = await as('authenticated', ADMIN, `select count(*)::int as c from public.menu_items where id = 'spec-ragi-natukodi'`);
    assert.equal(admin.rows[0].c, 1);
  } finally {
    await db.exec(`update public.menu_items set is_published = true where id = 'spec-ragi-natukodi'`);
  }
});

test('visitors and non-admin users cannot change the menu, prices or hours', async () => {
  for (const [role, user] of [['anon', null], ['authenticated', STRANGER]]) {
    const upd = await as(role, user, `update public.menu_items set price = 0.01 returning id`);
    assert.equal(upd.rows.length, 0, `${role} changed prices`);
    const hours = await as(role, user, `update public.opening_hours set opens_at = null, closes_at = null returning weekday`);
    assert.equal(hours.rows.length, 0, `${role} changed hours`);
    const del = await as(role, user, `delete from public.menu_items returning id`);
    assert.equal(del.rows.length, 0, `${role} deleted dishes`);
    await rejects(as(role, user, `insert into public.menu_items (id, category_id, name, price) values ('hack', 'breakfast', 'Hack', 1)`));
    await rejects(as(role, user, `insert into public.special_closures (closure_date) values ('2026-12-25')`));
  }
});

test('admins can change prices, mark sold out, edit hours and add closures', async () => {
  const price = await as('authenticated', ADMIN, `update public.menu_items set price = 18.49, is_available = false
    where id = 'spec-ragi-natukodi' returning price, is_available`);
  assert.deepEqual(price.rows[0], { price: '18.49', is_available: false });
  const hours = await as('authenticated', ADMIN, `update public.opening_hours set opens_at = '10:00' where weekday = 0 returning opens_at`);
  assert.equal(hours.rows[0].opens_at, '10:00:00');
  const closure = await as('authenticated', ADMIN, `insert into public.special_closures (closure_date, note) values ('2026-12-25', 'Christmas') returning note`);
  assert.equal(closure.rows[0].note, 'Christmas');
});

test('catering requests are invisible and unwritable for visitors and non-admins', async () => {
  await db.exec(`insert into public.catering_inquiries (name, contact, event_date, guest_count, preference)
                 values ('Priya', 'priya@example.com', '2026-12-20', 40, 'Vegetarian Feast')`);
  for (const [role, user] of [['anon', null], ['authenticated', STRANGER]]) {
    const read = await as(role, user, `select count(*)::int as c from public.catering_inquiries`);
    assert.equal(read.rows[0].c, 0, `${role} could read catering requests`);
    await rejects(as(role, user, `insert into public.catering_inquiries (name, contact, event_date, guest_count, preference)
      values ('Spam', 'x@y.z', '2026-12-20', 1, 'Vegetarian Feast')`));
  }
  const admin = await as('authenticated', ADMIN, `update public.catering_inquiries set status = 'contacted' returning status`);
  assert.equal(admin.rows[0].status, 'contacted');
});

test('the service role (Edge Function) can save a catering request', async () => {
  const res = await as('service_role', null, `insert into public.catering_inquiries (name, contact, event_date, guest_count, preference)
    values ('Ravi', '(972) 555-0101', '2027-01-10', 120, 'Non-Veg Royal Spread') returning status`);
  assert.equal(res.rows[0].status, 'new');
});

test('only admins can upload dish photos', async () => {
  await rejects(as('anon', null, `insert into storage.objects (bucket_id, name) values ('dish-photos', 'x.jpg')`));
  await rejects(as('authenticated', STRANGER, `insert into storage.objects (bucket_id, name) values ('dish-photos', 'x.jpg')`));
  const ok = await as('authenticated', ADMIN, `insert into storage.objects (bucket_id, name) values ('dish-photos', 'x.jpg') returning name`);
  assert.equal(ok.rows[0].name, 'x.jpg');
});

test('data checks reject bad values even for admins', async () => {
  await assert.rejects(as('authenticated', ADMIN, `update public.menu_items set price = -1 where id = 'spec-ragi-natukodi'`), /check constraint/);
  await assert.rejects(as('authenticated', ADMIN, `update public.opening_hours set opens_at = '23:00', closes_at = '10:00' where weekday = 2`), /check constraint/);
  await assert.rejects(as('authenticated', ADMIN, `update public.menu_items set spice_level = 'Volcanic' where id = 'spec-ragi-natukodi'`), /check constraint/);
});
