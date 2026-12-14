# SkillSwap — Share Your Skills. Learn Without Limits.

A premium peer-to-peer skill exchange platform where students teach one another and
trade **time credits** instead of money. Built as a hackathon-style full-stack demo
with a cinematic 3D landing experience.

**Enrollment No. 2601040025**

## Features

### Landing page
- Cinematic interactive 3D hero (React Three Fiber): metallic golden orbital rings,
  luminous core sphere, orbiting satellites, floating geometry and particles,
  cursor parallax, `prefers-reduced-motion` support and a CSS fallback if WebGL fails.
- Stats, how-it-works, featured skills, why-skill-swap, testimonials, final CTA,
  premium footer — enrollment number shown in hero, footer and dashboard sidebar.

### Application dashboard (no login — demo member switcher)
- **Skill Marketplace** — 14 seeded offers; search by title/mentor, category & level
  filters (combinable), sort by credit cost or mentor rating, open-slot counts,
  fully-booked states, own-offer protection.
- **Credit Wallet** — every member starts at exactly 10 credits; full ledger with
  Initial Credits / Booking Deduction / Cancellation Refund / Mentor Earnings;
  balance is always derived from the ledger; CSV export.
- **Session Booking** — date/time slot picker, unique `SS-XXXXX` booking IDs,
  atomic credit deduction, and all mandatory validations: insufficient credits,
  past/occupied slots, max 3 active bookings, overlapping sessions (duration-aware),
  own-offer rejection — all checked *before* any state change.
- **My Sessions** — Booked / Completed / Cancelled statuses; cancellation refunds
  100% ≥2h before start, 50% (rounded down) inside 2h; slot is freed on cancel;
  one-time 1–5 star ratings on completed sessions.
- **Mentor Desk** — validated offer creation form (required fields, credits 1–5,
  ≥1 future slot), bookings sorted by start time, completion gated on session
  start with exactly-once credit payout to the mentor.
- **Extras** — mentor leaderboard, notification center, member-isolated state,
  localStorage persistence with corruption-safe reseed, one-click Reset Demo Data.

## Tech stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS** (custom black & champagne-gold design system)
- **React Three Fiber + drei + three** (lazy-loaded 3D hero)
- **Framer Motion**, **React Router**, **Lucide icons**
- **LocalStorage persistence** + a central pure business-logic engine
  (`src/lib/engine.ts`) shared by UI and tests — all wallet/booking mutations are
  atomic state transitions.

## Scripts

```bash
npm install
npm run dev      # local dev server
npm run build    # production build (tsc + vite)
npm run preview  # preview production build
node scripts/engine.test.mjs  # rebuild: npx esbuild scripts/engine.test.ts --bundle --format=esm --platform=node --outfile=scripts/engine.test.mjs && node scripts/engine.test.mjs
```

## Deployment (Vercel)

**Live demo: https://skillswap-kappa-three.vercel.app**


```bash
npm i -g vercel
vercel        # preview
vercel --prod # production
```

`vercel.json` already includes the SPA rewrite. No environment variables needed —
all state lives in the browser's LocalStorage.

## Architecture notes

- `src/data/seed.ts` — fictional members, offers, balanced ledger history.
  Seed transactions are credit-neutral pairs so every member still starts at 10.
- `src/lib/engine.ts` — pure functions (`bookSession`, `cancelSession`,
  `completeSession`, `rateSession`, `createOfferState`) returning either a new
  immutable state or a validation error. The React store dispatches the result,
  so failed operations can never partially mutate wallet/booking data.
- `src/store/SkillSwapContext.tsx` — provider, selectors, persistence.

## AI tools used

Devin (Cognition) — AI coding agent — was used to design and implement the
application, including the 3D scene, business logic and this documentation.

## Known issues

- Demo state is per-browser (LocalStorage); there is no backend sync.
- Slot availability is computed relative to "today"; offers seeded before first
  launch keep their 7-day window from whenever the demo data was generated.
- The 3D hero lazy-loads ~240 KB gzip of Three.js after first paint.
