# AGENTS.md

## Architecture
- `public/index.html` — the entire frontend (French UI). It is the user's own design: keep its look and wording, and make targeted edits instead of rewrites. It has three views (client, barman, poster) switched in-page.
- `netlify/server/index.ts` — Netlify Server handler on `/api/*` (plain fetch handler, no framework).
  - `POST /api/login` checks the barman PIN
  - `POST /api/orders` creates an order (public)
  - `GET /api/orders/:id` returns one order (public; IDs are random UUIDs kept in the guest's localStorage)
  - `POST /api/orders/:id/thanks` sets the thank-you flag (public)
  - `GET /api/orders`, `POST /api/orders/:id/ready`, `DELETE /api/orders/:id` require the `x-barman-pin` header
- `public/manifest.webmanifest`, `public/sw.js`, `public/icons/` — installable PWA, packaged for Google Play as a Trusted Web Activity (PWABuilder). The service worker never caches `/api/*`; bump `CACHE` in `sw.js` when shell files change. Digital Asset Links go in `public/.well-known/assetlinks.json` (needs the Play signing SHA-256).
- `db/schema.ts` + `db/index.ts` — Drizzle schema/client for Netlify Database. Migrations are in `netlify/database/migrations/` (generate with drizzle-kit, never edit applied ones).

## Conventions and decisions
- The drink, sugar and milk lists exist both in the page (`DRINKS`) and in the server (for validation). Update both together.
- Order status values are French strings (`En préparation`, `Prête`) to match the UI.
- The PIN comes from the `BARMAN_PIN` env var (default `1234`). It is sent on each barman request and kept in sessionStorage.
- Live updates use polling every 4 s while the tab is visible (no WebSockets, to keep things simple).
- All user-provided text is HTML-escaped (`esc()`) before it goes into `innerHTML`.
- The QR poster encodes the site's root URL and uses api.qrserver.com for the image.
