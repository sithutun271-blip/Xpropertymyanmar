# EstateIQ — AI Real Estate App

A mobile-first real estate app on **Hono + Cloudflare Pages** with **Cloudflare D1** persistence.
Built from a set of Dribbble property-app references (AI home search, map browse, tour booking,
saved/compare, AI photo-diagnosis for maintenance).

## Project Overview
- **Name**: EstateIQ
- **Goal**: Let renters and buyers discover, shortlist, value and tour homes — with AI doing the filtering.
- **Design language**: soft pastel glass, ink-black pill CTAs, rounded 24–30px cards, floating bottom nav with a raised AI orb.

## Live URLs
- **Preview (sandbox)**: https://3000-i6zntmv1ehogzvzcavbau-3844e1b6.sandbox.novita.ai
- **Production**: not deployed yet (deploy target to be confirmed)

## Features (implemented)
| Screen | What it does |
|---|---|
| Onboarding | 3-slide intro → auth |
| Auth | Email/password signup + sign in, "continue as guest", session cookie |
| Home | Location picker, **AI search bar**, featured Prime Rent hero card with Area/Rooms/Parking overlay, recommendation rail, category grid, nearby homes |
| Explore | Buy/Rent toggle, city tabs, property-kind chips, sort cycling, filter sheet with **price histogram + dual range**, beds/baths/parking steppers, amenities |
| Map | Full-screen stylised SVG map with price pins, zoom, location pill, listing rail |
| Property detail | Photo gallery switcher, spec tiles (Area/Rooms/Parking), **AI estimated value card**, description, amenities, agent card, similar homes, sticky Contact/Schedule bar |
| Estimated value | AI estimate + range + confidence, value history line chart, drivers breakdown, price history table |
| Schedule tour | In-person / video-chat toggle, 10-day date strip, time slots, name & phone → writes to D1 |
| Tour status | 3-step Pending → Paired → Confirmed stepper, reschedule, cancel |
| Cancel tour | Reason radio list (matches reference) → status `cancelled` |
| Saved | Saved homes + Tours tabs, compare entry point |
| Compare | Pick 2 homes → side-by-side table (price, size, price/sqft, AI estimate, amenities) + AI verdict |
| Ask AI | Chat UI, 3 capability tiles, suggestion prompts, real NL → criteria → ranked matches with % fit |
| AI Analysis | Upload a photo + describe it → detects issue, category, location, priority, confidence → creates a maintenance report |
| Profile | Tenant dashboard (rent due card, AI property assistant, quick actions), saved/tours tabs, settings, sign out |
| Agent profile | Stats, active listings, reviews, call/message |

## API
All under `/api`.

| Method | Path | Description |
|---|---|---|
| GET | `/bootstrap` | user, properties, saved ids, tours, reports, cities |
| POST | `/auth/guest` · `/auth/signup` · `/auth/login` · `/auth/logout` | session auth (HttpOnly cookie) |
| GET | `/properties` | filters: `purpose, kind, city, q, minPrice, maxPrice, beds, baths, parking, amenity, sort, limit` |
| GET | `/properties/:slug` | property + history + agent + valuation + similar |
| POST | `/saved/:id` | toggle save (auth) |
| GET | `/saved` | saved properties (auth) |
| POST | `/ai/search` | `{query}` → `{answer, criteria, results[], total}` |
| POST | `/ai/analyse-photo` | `{note, hasPhoto}` → `{issue, category, location, priority, confidence, actions[]}` |
| POST/GET | `/tours` | create / list tours (auth) |
| PATCH | `/tours/:id` | reschedule or set status (auth) |
| POST/GET | `/reports` | maintenance reports (auth) |
| GET | `/agents/:id` | agent + listings + reviews |
| POST | `/compare` | `{slugs:[a,b]}` → items with `valuation` + `pricePerSqft` |

## Data Architecture
**Cloudflare D1** (`estateiq-production`, binding `DB`).

Tables: `users`, `sessions`, `agents`, `properties`, `agent_reviews`, `saved`, `tours`, `tour_events`,
`reports`, `messages`, `price_history`, `value_history`.

- `migrations/0001_init.sql` — schema + indexes
- `migrations/0002_seed.sql` — 18 properties (NY, San Jose, LA, Sydney, Melbourne, Brisbane, Geelong, Ballarat, Ubud, Jakarta, Saint Laurent), 4 agents, reviews, price/value history

Images are local optimised WebP files in `public/static/img/` (~2.2 MB total, no hotlinking).

## AI implementation note
The AI features are **deterministic, server-side engines** in `src/lib/ai.ts` — not calls to an
external LLM. The sandbox's LLM proxy returns `free_plan_block` on this plan, so instead of
shipping canned text the app does real work at the edge:
- `parseCriteria()` turns plain English into structured filters (purpose, kind, city, beds, baths, budget, amenities, luxury/family/cheap signals).
- `rankProperties()` scores all listings and returns per-match reasons and a fit score.
- `valuate()` computes an estimate from city peer $/sqft, adjusted for beds, pool, parking, build age and rating, with magnitude-aware rounding and a confidence based on peer count.
- `analysePhoto()` classifies a maintenance note into issue / category / location / priority / next actions.

Swapping in a real model later only needs the four function bodies replaced.

## User Guide
1. Open the preview URL → tap through the 3 onboarding slides → **Continue as guest** (or sign up).
2. **Home**: tap the AI search bar, ask *"a 3-bed villa in Manhattan with a pool under $4,000 rent"*.
3. **Search**: toggle Buy/Rent, tap the sliders icon for the filter sheet with the price histogram.
4. Tap any card for details → **Schedule tour**, or **AI estimated value** for the valuation sheet.
5. **Saved** → heart homes → **Compare saved homes** (or the compare icon) → pick two.
6. **Profile** → *Report issue* → upload a photo, describe it → **Create report**.

Deep links: `?tab=home|explore|ai|saved|profile`, `?p=<slug>`, `?screen=onboard`.

## Deployment
- **Platform**: Cloudflare Pages
- **Status**: preview running locally (`wrangler pages dev dist --d1=estateiq-production --local`), production not deployed
- **Stack**: Hono 4 + TypeScript + Vite + Cloudflare D1 + vanilla ES-module frontend (no framework)
- **Last Updated**: 2026-10-29

### Local commands
```bash
npm run build                                              # vite build → dist/
pm2 start ecosystem.config.cjs                             # wrangler pages dev on :3000
npx wrangler d1 migrations apply estateiq-production --local
```

## Not yet implemented
- Real Cloudflare D1 instance (`wrangler d1 create estateiq-production`) — `database_id` in `wrangler.jsonc` is a placeholder
- Third-party SSO (Google/Apple buttons currently sign in as guest)
- Real payment for "Pay rent"; document download
- Photo uploads are stored as `attached` flags, not persisted to R2
- Buyer/seller listing creation flow

## Next steps
1. Choose the deploy path (Cloudflare account via `wrangler pages deploy`, or Genspark hosted deploy) and create the production D1 database.
2. Replace `database_id` and run `wrangler d1 migrations apply estateiq-production --remote`.
3. Optional: swap the rule-based AI engine for a real LLM call in `src/lib/ai.ts`, and persist report photos to R2.
