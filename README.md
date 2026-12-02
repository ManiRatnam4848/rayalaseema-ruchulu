# Rayalaseema Ruchulu

Website for **Rayalaseema Ruchulu**, an authentic Telugu restaurant in Frisco, Texas.

- Home page: landing hero, kitchen story, Rayalaseema specials wheel, heritage, location and catering
- Menu page (`/menu`): full menu with search, diet and heat filters, categories and related dishes
- Owner admin panel (`/admin`): dishes, prices, photos, sold out, specials, hours, holiday closures, catering requests and contact details
- Online ordering links to the restaurant's Square ordering page

**Visit:** 14339 Eldorado Pkwy #160, Frisco, TX 75035 · (972) 704-3192

## Tech

React, TypeScript, Vite, Tailwind CSS, Motion and Lenis smooth scrolling. Supabase (Postgres, Auth, Storage, Edge Functions) for the menu, admin panel and catering requests.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install --legacy-peer-deps
npm run dev
```

Then open http://localhost:3000. Without database settings the site runs on the built-in menu in `src/data/menuData.ts`, and the admin panel is disabled.

To use the database locally, create `.env.local` (never commit it):

```bash
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<the project's anon / publishable key>
```

## Tests

```bash
npm test            # app, admin and catering checks
npm run typecheck
```

The database security rules have their own test, which runs the real migration in an in-memory Postgres (PGlite):

```bash
PGLITE_PATH=<path to @electric-sql/pglite> node --test scripts/db-test/rls.test.mjs
```

## Database setup (Supabase)

1. **Schema:** run `supabase/migrations/20261202000001_init.sql` in the Supabase SQL editor.
2. **Starting data:** run `supabase/seed.sql`. Regenerate it from the built-in menu with `npm run db:seed`.
3. **Admin account:** in Authentication → Users, add the owner's user, then in the SQL editor:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```
4. **Catering function:** deploy `supabase/functions/submit-catering` and set its secrets: `RESEND_API_KEY`, `NOTIFY_EMAIL`, `NOTIFY_FROM`, `ALLOWED_ORIGINS` (the website's URL).
5. **Website:** set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting provider (Vercel → Settings → Environment Variables) and redeploy.

If the database is ever unreachable, the public site keeps working on the built-in menu.

## Build

```bash
npm run build
```

The production site is written to `dist/`.
