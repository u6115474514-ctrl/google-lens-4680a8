# Le bar de Titi 49

A free drink-ordering web app for "Le bar de Titi 49" (Bar • Boissons • Ambiance DJ), in French. Guests scan a QR code, choose a drink (with sugar/milk options) and follow its status live. DJ Titi gets a private, code-protected screen on a tablet to see incoming orders, mark them ready and receive the guests' "Merci beaucoup !". A third screen shows a printable QR-code poster.

## Technologies

- A single static page, `public/index.html` (plain HTML/CSS/JS, no build step)
- Netlify Server (`netlify/server/index.ts`) for the `/api/*` endpoints
- Netlify Database (managed Postgres) with Drizzle ORM, so every device sees the same orders

## Run locally

```bash
npm install
npx netlify dev --port 8889
```

## Configuration

- `BARMAN_PIN` (optional environment variable): the code for DJ Titi's private area. Defaults to `1234`, so set your own value in the Netlify UI and redeploy.

## Changing the database

Edit `db/schema.ts`, then run `npx drizzle-kit generate --name <change_name>`. Netlify applies migrations on deploy.
