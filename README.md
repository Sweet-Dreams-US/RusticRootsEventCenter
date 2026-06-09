# Rustic Roots — Vineyard Events & Weddings

A demo marketing site **and** a full operations dashboard for **Rustic Roots**, a countryside
vineyard event venue in Auburn, Indiana — the next chapter of the former *Byler Lane Winery &
Event Center*.

Built by **Sweet Dreams Music LLC** as a pitch demo. Hosted free on GitHub Pages until the
engagement is confirmed; imagery is AI-generated placeholder and will be swapped for the venue's
real photography once retained.

---

## ✨ What's inside

### Public marketing site (`/`)
A scroll-driven, color-shifting brand experience:

- **Parallax hero** with a word-staggered headline and the Byler Lane heritage story
- **Our Story** with animated stat counters (10 years, 22 acres, 1,500 vines…)
- **The Spaces** — five venue spaces, each leading with its own accent color (wine → sage → clay → plum → gold)
- **Celebrations** — event types over a deep vine-green section with a marquee ribbon
- **Gallery** — editorial masonry with a lightbox
- **Live availability calendar** — reads real booking data; shows Available / On hold / Booked / Closed
- **Booking request form** — submits an inquiry that lands instantly in the operations pipeline
- Testimonials, a parallax CTA band, and a full footer

### Operations dashboard (`/#/portal`)
No login — switch between **Admin / Manager / Staff** perspectives in the sidebar:

| Area | Admin | Manager | Staff |
|------|:---:|:---:|:---:|
| Overview (KPIs, revenue chart, attention feed) | ✅ | ✅ | |
| Inquiries pipeline (drag-to-stage Kanban, callbacks, activity log) | ✅ | ✅ | |
| Events (resource teams, staff, checklists, financials) | ✅ | ✅ | |
| Calendar (master booking calendar) | ✅ | ✅ | |
| Staff & Scheduling (assign shifts to events) | ✅ | ✅ | |
| Vendors (preferred partner directory) | ✅ | ✅ | |
| Accounting (income/expense charts, invoices, transactions) | ✅ | | |
| Reports (funnel, lead sources, win rate, occupancy) | ✅ | ✅ | |
| Settings (venue profile, spaces, demo reset) | ✅ | | |
| My Schedule / My Events (personal shift agenda) | | | ✅ |

All edits persist to `localStorage`; **Reset demo data** in the sidebar restores the seed.

---

## 🧱 Tech stack

- **Vite** + **React 19** + **TypeScript**
- **Tailwind CSS v4** (CSS-first `@theme` tokens)
- **Motion** (`motion/react`) for animation
- **Recharts** for dashboard charts
- **Zustand** (persisted) as the single shared data store
- **React Router** (`HashRouter`) — bulletproof on GitHub Pages

Fonts: **Fraunces** (display), **Hanken Grotesk** (body), **Pinyon Script** (accents).

---

## 🚀 Local development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # preview the production build
npm run typecheck  # strict TS check
```

---

## 🌐 Deploy to GitHub Pages

A workflow is included at `.github/workflows/deploy.yml`.

1. Push to the `main` branch of `Sweet-Dreams-US/RusticRootsEventCenter`.
2. In the repo: **Settings → Pages → Build and deployment → Source = "GitHub Actions"**.
3. The site publishes to **https://sweet-dreams-us.github.io/RusticRootsEventCenter/**.

> The Vite `base` is set to `/RusticRootsEventCenter/` for production builds only; local dev stays at `/`.
> If the repo is ever renamed, update `base` in `vite.config.ts`.

---

## 🖼️ Regenerating imagery

Venue images live in `public/img/` and are referenced via `asset("img/…")`.
`scripts/fetch-images.mjs` downloads generated images (Higgsfield) into that folder — edit the
`MAP` and run `node scripts/fetch-images.mjs`. The site shows branded gradient placeholders for any
image that's missing, so it always looks intentional.

---

## 📁 Project structure

```
src/
  lib/         brand, types, store (zustand), format, availability, clock
  data/        seed.ts — all demo data (staff, events, inquiries, transactions…)
  components/
    ui/        Photo, Logo, Button, Reveal, CountUp, Marquee
    site/      Navbar, Hero, Story, Spaces, Experiences, Gallery,
               Availability, Booking, Testimonials, CtaBand, Footer
    dashboard/ kit (primitives) + one file per portal tab
  pages/       Landing.tsx, Portal.tsx
```
