# Rayalaseema Ruchulu

Website for **Rayalaseema Ruchulu**, an authentic Telugu restaurant in Frisco, Texas.

- Home page: landing hero, kitchen story, Rayalaseema specials wheel, heritage, location and catering
- Menu page (`/menu`): full menu with search, diet and heat filters, categories and related dishes
- Online ordering links to the restaurant's Square ordering page

**Visit:** 14339 Eldorado Pkwy #160, Frisco, TX 75035 · (972) 704-3192

## Tech

React, TypeScript, Vite, Tailwind CSS, Motion and Lenis smooth scrolling.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install --legacy-peer-deps
npm run dev
```

Then open http://localhost:3000.

## Build

```bash
npm run build
```

The production site is written to `dist/`. Restaurant details (address, phone, hours, links) live in `src/data/restaurantInfo.ts`.
