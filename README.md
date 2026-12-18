# Aranya Atelier — Botanical Nursery & Landscape Studio

Interactive 3D botanical showcase, plant inventory catalogue, garden walkthrough, and landscaping consultation platform built for **Firebase Hosting (Spark Free Plan)**.

## Customizing Client Business Information

All sample/demo business identity, phone numbers, WhatsApp routing, hours, and Google Maps coordinates live in one centralized configuration file:

- `src/config/businessConfig.ts`

Update `BUSINESS_CONFIG` (and `index.html` JSON-LD / meta tags if desired) before publishing for a live nursery client.

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run typecheck` — Run strict TypeScript checking
- `npm run build` — Output static Spark-compatible bundle to `dist/`
- `npm run preview` — Preview production build locally
- `npm run render:assets` — Optional fallback procedural asset renderer (`public/images/` ships with curated real-world photography encoded as `.webp` and `.avif`)
- `node scripts/verify-site.mjs` — Run automated Playwright browser & WebGL verification against `dist/`

## Firebase Hosting (Spark Free Plan)

`firebase.json` serves pure static files from `dist/` with immutable asset caching and SPA fallback — zero Cloud Functions, zero Cloud Run, and zero Blaze billing dependencies.

When ready to deploy after review:

```bash
npm run build
npx -y firebase-tools@latest deploy --only hosting
```
