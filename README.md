# Throttle Pitstop — Frontend

Next.js (App Router) + Tailwind storefront for Throttle Pitstop
(Anwar Center, Karen). Covers **Phase 0–3** of the build plan: site
shell, branding, the product catalog (shop grid + product detail), and
cart + guest checkout, reading from the Django backend API.

## Stack
- Next.js 14 (App Router, JavaScript)
- Tailwind CSS
- Fonts: Bebas Neue (display) + Inter (body), via next/font/google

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

## API configuration

Production defaults to `https://throttle-pitstop-backend.onrender.com/api`;
development defaults to `http://localhost:8000/api`. Override either with
`NEXT_PUBLIC_API_BASE_URL` (preferred) or `NEXT_PUBLIC_API_URL`. If both are set,
`NEXT_PUBLIC_API_BASE_URL` takes precedence. Set these before building and
redeploy after changes. A Vercel deployment must use a publicly reachable API,
not a localhost address.

## What's here

- `/` — Home: full-screen video hero, the "scroll is the throttle" sequence,
  the New drop banner, category strip, featured products
- `/launch/[slug]` — Product launch pages, built in Django admin (Launches)
- `/shop` — Full catalog grid with category filter sidebar
- `/shop/[slug]` — Product detail page
- `/checkout` — Checkout as a guest or signed in (signed in: saved address
  and bike fill in, and the order is kept in the account)
- `/order-confirmation/[id]` — Order summary after checkout
- `/account/login`, `/register`, `/forgot-password`, `/reset-password` — Sign in
- `/account` — Overview, orders, workshop bookings (and `/account/bookings/new`),
  garage, saved gear and details (profile, addresses, password, close account)
- `/contact` — Phone numbers, opening hours, location
- `/about` — Shop story, values and the gear range
- `/services` — Workshop service menu and booking steps (edit the list in `src/lib/services.js`)

## Design notes

- **Palette:** white, black and orange only. Colours and fonts are Tailwind
  tokens in `tailwind.config.js` (`throttle.orange`, `throttle.ink`, etc.).
  Change brand colours there, not by hunting for hex codes in components.
- **Type:** Bebas Neue for headlines (`.display-xl/lg/md`), Inter for body.
  Both are loaded by `next/font` in `app/layout.js`; don't redefine
  `--font-display`/`--font-body` in CSS or the fonts silently fall back.
- **Shared styles** live in `app/globals.css`: buttons (`.btn-primary`,
  `.btn-dark`, `.btn-ghost-light`, `.btn-ghost-dark`), `.eyebrow` labels,
  `.field` inputs, `.text-outline` type, and textures (`.grain`,
  `.grid-lines`, `.stripes`).
- **Every page opens on a dark banner** (`components/PageHero.js`) because
  the header is transparent at the top of the page and turns white on scroll.
- **Motion:** scroll-in animations use `components/Reveal.js`; the scroll
  sequence's gauge is `components/home/RevGauge.js`. All motion is switched off
  for visitors with "reduce motion" enabled: no video, scrubbing, parallax or
  grain, and the sequence shows its key frame and all its text instead.
- **Night layer:** add `.night` to any section for the after-dark look
  (near-black with a blue-grey haze). Helpers in `globals.css`: `.bloom` /
  `.bloom-orange` (glow on headings), `.glow-orange` / `.glow-cool`,
  `.glow-edge` (a lit hairline on top), `.card-night` (glossy dark card with a
  light sweep on hover; `ProductCard tone="night"` uses it) and
  `components/LightStreaks.js` as a divider. The header turns to dark glass
  over `.night` sections by itself. Keep body text at `text-white/65` or
  brighter on these for WCAG AA.
- **Buttons:** `.btn-primary` uses ink text on orange: white on the brand
  orange is 2.6:1, below the WCAG AA minimum.
- **Sound** is off until the visitor turns it on. The choice is shared by the
  intro, the hero and the scroll sequence through `src/lib/sound.js`.
- **Logo:** `public/logo-mark.png` is the transparent version used on the
  site. Favicons are `app/icon.png` and `app/apple-icon.png`.
- Shop hours, phone numbers and location live in `src/lib/shop.js`, and
  every page reads them from there.
- `src/lib/api.js` is the only place that talks to the backend. Add
  new endpoints there, not with raw `fetch()` calls scattered in pages.

## Footage

The shop doesn't need to film anything new: every video slot works with any
clip staff drop in, and falls back to a still if the video can't play. Paths
are in `src/lib/media.js`; the scripts below write to those paths, so after
running one, commit the new files and redeploy. Both scripts need `ffmpeg`.

### Home hero video

The hero is currently the Axor Agera smoke reveal: it plays once when the
intro has gone and holds on the helmet. To change it:

```bash
scripts/make-hero.sh [--once] path/to/clip.mp4 [start-seconds] [length=12] [poster-seconds=1]
```

Writes `public/media/hero/`: `hero-1080.mp4` + `.webm`, `hero-720.mp4` +
`.webm` (phones), `hero-poster.jpg` (the opening still) and `hero-end.jpg`
(the last frame), and records the settings in `manifest.json`.

- **A loop** (no flag): a steady, mostly dark 10–15 s shot that loops well.
  Use poster-seconds 1 so a fade-in from black isn't the opening still.
- **A reveal** (`--once`): plays once and holds on its last frame. Use
  poster-seconds 0 so the page opens on the clip's first frame. Visitors with
  reduced motion or data saver on, or whose browser blocks autoplay, see the
  last frame as a still.

Film or pick it **16:9 landscape**, 1920×1080 or larger, under 6 MB at
1080p. The "Sound on" button only appears if the clip has a sound track.

**Framing** is set in `HERO_MEDIA` in `src/lib/media.js`:

- `layout.desktop`: `"right"` (the video fills the right of the screen and
  fades out behind the headline; best for one subject such as a helmet; keep
  it in the middle or right of the frame) or `"full"` (edge to edge; keep the
  subject right of centre). The desktop framing starts at 1024px wide.
- `layout.phone`: `"top"` (the video fills the top 60% of the screen with
  the headline below; used on phones and tablets held upright) or `"full"`
  (behind the headline).
- `phoneFocus`: which part of the landscape frame phones keep, as CSS
  `object-position` (`"60% 50%"` = a little right of centre). Phones see
  roughly the middle 40% of the frame's width, so check the subject fits.

Optionally, a separate clip for phones:

```bash
scripts/make-hero.sh --phone path/to/clip.mp4 [start-seconds] [length=12] [poster-seconds=1] [focus=0.5]
```

Writes `hero-phone.mp4` + `.webm` (4:5, 864×1080), `hero-poster-phone.jpg`
and `hero-end-phone.jpg`, and switches phones to them. Film it upright (a
phone held upright is fine) with the subject in the middle; a landscape clip
works too, and `focus` (0 = left, 1 = right) picks the slice.
`scripts/make-hero.sh --no-phone` puts phones back on the desktop clip.

### Scroll is the throttle

```bash
scripts/make-frames.sh path/to/clip.mp4 [frames=150] [focus=0.5]
```

Turns 4–8 s of footage into 120–180 WebP frames at two sizes
(`public/media/sequence/lg` 1280×720 for desktops, `sm` 720×1280 for phones)
plus `manifest.json`. `focus` (0–1) is where the phone crop sits across the
frame. A slow push-in, a pan round the bike or lights switching on work best;
the clip should end on the close-up the last text beat is about. Frames load
coarse to fine when the visitor nears the section, and only phone-sized frames
load on phones. Keep the `lg` folder under about 6 MB.

### Slots and sizes

| Slot | Where it's set | Recommended |
| --- | --- | --- |
| Home hero video | `make-hero.sh` (`--once` for a reveal) | 16:9 landscape, 1920×1080 or larger, 10–15 s loop or a short reveal, under 6 MB |
| Home hero video (phones, optional) | `make-hero.sh --phone` | Upright 4:5 or 9:16, 1080 px wide or more, subject in the middle |
| Home hero stills | `make-hero.sh` (taken from each clip) | Opening and last frame, 1920×1080 JPEG (~150 KB) |
| Scroll sequence | `make-frames.sh` | Landscape source, 1920×1080+, 4–8 s, steady camera |
| Launch opening video | Admin → Launches → hero video (or link) | MP4 (H.264), 1920×1080, 8–15 s, under 8 MB, no important audio |
| Launch opening image | Admin → Launches → hero image (or link) | 2400×1350 JPEG/WebP, dark, subject right of centre. Also the still behind the video, and the New drop banner image |
| Detail close-up chapter | Admin → chapter image | 2400×1600 or larger: it slowly zooms to 135% |
| "The problem it solves" / "Text and image" chapters | Admin → chapter image | 1600×2000 (4:5) for the problem, 1600×1200 (4:3) for text and image |
| Before / after slider | Admin → chapter image + "after" image | Two photos, same framing, 2000×1500 (4:3) |
| Fitted on real bikes | Admin → Launches → fitted photos | 1200×1500 (4:5) each, 3–8 photos |

Uploads only stay on a server with persistent media storage. Until the backend
has one (see its README), paste a link to an image or video hosted elsewhere
into the "or paste a link" field next to each upload.

## Customer accounts

Sign-in is email and password against the Django API, but the browser never
talks to Django for account data and never sees a token:

- `src/app/api/session/*` (sign in, sign up, sign out, password reset) and
  `src/app/api/backend/[...path]` (the customer's own data) are route
  handlers on this site. They call Django from the server and keep the JWTs
  in two httpOnly cookies on the storefront's own domain: `tp_access`
  (14 minutes) and `tp_refresh` (30 days). Cookies are `Secure` in
  production and `SameSite=Lax`, and every non-GET call must come from this
  site's own origin. This works in Safari, which blocks the cross-site
  cookies a direct Vercel→Render setup would need.
- The proxy passes through only an allowlist of paths (addresses, bikes,
  bookings, wishlist, account orders, profile, password, close account,
  and placing an order).
- `src/middleware.js` refreshes an expired access token on page loads and
  sends signed-out visitors from `/account/*` to `/account/login?next=…`.
- `useAuth()` (`src/context/AuthContext.js`) gives client components the
  signed-in customer; `useWishlist()` the saved gear. A guest's hearts are
  kept in `localStorage` and moved into the account at sign-in.
- Guest checkout is unchanged. Orders placed while signed in are private to
  that account; the confirmation page reads them with the customer's cookie.

Nothing extra to configure here: the route handlers use the same
`NEXT_PUBLIC_API_BASE_URL`. On the backend, set the email variables and
`FRONTEND_URL` (this site's address, for reset links). See the backend
README.

## Launch pages

A launch page (`/launch/<slug>`) is built entirely in Django admin under
**Launches**: pick the product, write the headline and one line, add the
opening video/image, then chapters in order (problem, detail close-up,
spec numbers, before/after, fitted on real bikes, story), spec numbers and
fitted photos. Tick *published* to put it live. Price, stock and Add to bag
come from the product, so they're never typed twice. A chapter whose photos
are missing is skipped rather than shown empty. The newest published launch
is shown as the New drop banner on the home page.

## What's not built yet

Real M-Pesa payment is Phase 4–5 — checkout records the chosen
payment method, but doesn't take payment online yet. See
`throttle-pitstop-build-plan.md`.
