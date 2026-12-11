# Throttle Pitstop — Frontend

Next.js (App Router) + Tailwind storefront for Throttle Pitstop
(Anwar Centre, Karen). Covers **Phase 0–3** of the build plan: site
shell, branding, the product catalog (shop grid + product detail), and
cart + guest checkout, reading from the Django backend API.

## Stack
- Next.js 14 (App Router, JavaScript)
- Tailwind CSS
- Fonts: Archivo with variable width and weight, via next/font/google

## Quick start

```bash
npm install
cp .env.local.example .env.local
# edit .env.local if your backend isn't on localhost:8000

npm run dev
```

Visit `http://localhost:3000`. Make sure the backend is running first
(see `throttle-pitstop-backend/README.md`) and has been seeded:

```bash
python manage.py seed_catalog
```

...or the shop page will show an empty state.

## What's here

- `/` — Home, with hero, category strip, featured products
- `/shop` — Full catalog grid with category filter sidebar
- `/shop/[slug]` — Product detail page
- `/cart` — Cart with quantity editing and a link to checkout
- `/checkout` — Guest checkout (name, phone, delivery address, payment method)
- `/order-confirmation/[id]` — Order summary after checkout
- `/contact` — Phone numbers, opening hours, location
- `/about`, `/services` — Placeholder pages (real content is Phase 7)

## Storefront configuration

- Colours, type sizes, and layout widths live in `tailwind.config.js`.
- Store contact details and links live in `src/lib/shop.js`.
- Home hero copy lives in `src/lib/hero.js`. The six hero images and other assets to replace are listed in [docs/REPLACE-ME.md](docs/REPLACE-ME.md).
- Configure the Django API URL, including its `/api` suffix, with `NEXT_PUBLIC_API_URL`. The existing `NEXT_PUBLIC_API_BASE_URL` also works. Server requests go directly to the API. Browser requests use the same-origin `/store-api/` rewrite configured in Next.js.
- Order confirmation uses the token issued at checkout. The token is kept in the browser session and sent in `X-Order-Token`.

## What's not built yet

Real M-Pesa payment is Phase 4–5 — checkout records the chosen
payment method, but doesn't take payment online yet.
