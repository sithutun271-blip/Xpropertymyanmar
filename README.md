# XpropertyHub — Mandalay Parcels, Verified

A mobile-first Myanmar real-estate super-app on **Hono + Cloudflare Pages** with **Cloudflare D1**
persistence. Every price is in MMK, every township is Mandalay, every listing carries a digital
parcel record.

## Project Overview
- **Name**: XpropertyHub
- **Goal**: Let buyers, renters and landholders discover, verify, value and tour Mandalay property —
  with a digital land registry underneath every listing.
- **Design language**: ink-black + gold (`--ink #0b1420`, `--gold #eebc4a`), glass cards, gold map
  pins, nine-tab bottom bar with a raised AI orb, Inter + Noto Sans Myanmar.
- **Region**: Mandalay (Chanayethazan, Mahaaungmye, Pyigyidagun, Aungmyaythazan, Chanmyathazi,
  Amarapura, Sagaing, Pyin Oo Lwin)
- **Currency**: MMK — `သိန်း` = ×100,000, `သန်း` = ×1,000,000, plus k/M/B

## Live URLs
- **Preview (sandbox)**: https://3000-i6zntmv1ehogzvzcavbau-3844e1b6.sandbox.novita.ai
- **Production**: not deployed — see *Deployment* below

## Features (implemented)

### Discovery & detail
| Screen | What it does |
|---|---|
| Onboarding | 3-slide intro → auth |
| Auth | Email/password signup + sign in, "continue as guest", HttpOnly session cookie |
| Explore | Full-screen stylised SVG satellite map (deterministic streets from lat/lng, gold pins, no tiles/API key), buy/rent toggle, township chips, kind filter, filter sheet with price histogram + dual range |
| Property detail | Photo hero + **thumbnail rail with `1/N · N photos` counter**, spec tiles (land-aware: acres/parcel/zoning for land, beds/baths/area for built), **AI valuation card**, overview, amenities, parcel record, fractional card, **Futuristic & Legally Valid Specs dossier**, location map, agent card, **Digital Parcel Ref card → registry**, **Q&A section**, sticky like/Contact/Schedule bar, **Report a problem** |
| Estimated value | AI estimate + range + confidence, value history chart, drivers, price history table |
| Schedule tour | In-person / video-chat, 10-day strip, time slots → writes to D1 |
| Tour status | Pending → Paired → Confirmed stepper, reschedule, cancel |

### Futuristic & Legally Valid Specs dossier (new)
Collapsible dark card on every listing, ported from the reference
`futuristic_legally_valid_property_detail_specifications_system.tsx`:
1. **Legal Classification & Rights Status** — category, rights scope, Mapa/registry ref, transfers on record
2. **Futuristic Smart & Sustainable Specs** — power & grid, sensors & telemetry, structural/plot profile, plus a monospace **Ledger Digest**
3. **Legal Notice** — amber disclaimer that digital records are not a government title deed

### Q&A on listings (new)
Question list with author + relative time, and an inline "Ask about the title, boundaries, or viewing…"
input. Persisted in D1 (`property_questions`), served by `GET|POST /properties/:slug/questions`.

### Report a problem (new)
Sheet with the six Myanmar report reasons from the reference, verbatim:
`ဈေးနှုန်း မှားယွင်းသည်` · `ရောင်းပြီး / ငှားပြီး ဖြစ်နေသည်` · `ပုံများ လိမ်လည်သည်` ·
`ထပ်နေသော စာရင်း` · `ပိုင်ဆိုင်မှု သံသယ ရှိသည်` · `အတည်ပြုစစ်ဆေးရန် တောင်းဆိုသည်`
Plus an optional detail note. Posts to the existing `reports` table via `POST /reports`.

### Digital land registry (new — `?tab=registry`)
Deepens the parcel/verification screens with registry-desk tools:
- Parcel selector rail, record card (holder, holder role, Mapa ref, transfers, last updated)
- Ownership-chain card + full transfer timeline sheet (`GET /parcels/:id`)
- Registry desk actions: title search, encumbrance check, boundary survey, transfer verified,
  heritage registration, zoning enquiry — each appended to an **event log**
  (`registry_events`, `GET /registry?parcel=`, `POST /registry/:parcelNo/events`)
- Escape hatch to the listing that owns the parcel
- Standing warning: only authorized administrators change verification status

### 12-step listing wizard (`?tab=newlisting`)
Steps: purpose → category → basics → location → specs → pricing → **land** → photos → docs →
features → seller → review. Live completeness meter with a **60% server-enforced publish gate**,
draft autosave, client-side canvas photo downscale (max 12 photos @ 900px JPEG 0.72).

**Land classification is land-type-aware** — 12 land types in a 2-column grid with Burmese
subtitles, and the ownership/legal-rights list **changes per selected land type** with the exact
footer note *"Only rights compatible with {land type} are shown."*

| Land type | Rights offered |
|---|---|
| Grant Land · ဂရန့်မြေ | Freehold interest · Government grant/leasehold · Co-ownership · Inherited rights · Other |
| Permit Land · ပါမစ်မြေ | Government-authorized occupation/use · Permit-based · Co-ownership · Inherited rights · Other |
| Freehold Land · အပိုင်မြေ | Freehold interest · Leasehold rights · Co-ownership · Inherited rights · Other |
| Farmland / Agricultural · လယ်ယာမြေ | Farmland-use rights · Government-authorized occupation/use · Inherited rights · Other |
| La/Na 39 · လန ၃၉ | Government-authorized occupation/use · Permit-based · Other |
| Vacant, Fallow or Virgin · မြေလွတ်၊ မြေလပ်၊ မြေရိုင်း | Government grant/leasehold · Government-authorized occupation/use · Other |
| Forest Land · သစ်တောမြေ | Government-authorized occupation/use · Other |
| Urban Land · မြို့မြေ | Freehold · Government grant/leasehold · Leasehold · Condominium ownership · Co-ownership · Inherited · Other |
| Village Land · ကျေးရွာမြေ | Freehold interest · Government-authorized occupation/use · Co-ownership · Inherited rights · Other |
| Religious Land · သာသနာ့မြေ | Government-authorized occupation/use · Other |
| Government-Allocated Land · အစိုးရချထားမြေ | Government-authorized occupation/use · Government grant/leasehold · Leasehold · Other |
| Other / Not sure · အခြား / မသေချာ | All ten rights |

Changing the land type drops any previously chosen right that is no longer compatible. Each right
carries the reference's one-line explanation. Below it sits the **LAND AND TITLE DOCUMENTS**
checklist (Grant document · ဂရန်စာချုပ်, Permit document · ပါမစ်, Form 7 …) with a checkbox and a
paperclip attach action per row.

### Other screens
News feed, Tours, Pros directory, Verify (parcel claims + verification tasks), Ask AI (NL → criteria
→ ranked matches), Dashboard (portfolio, saved, tours, fractional, parcels), Queries + chat threads,
Saved + Compare (side-by-side table with AI verdict).

## API
All under `/api`.

| Method | Path | Description |
|---|---|---|
| GET | `/bootstrap` | user, properties, saved/liked ids, tours, reports, threads, verifications, parcels, fractional, townships |
| POST | `/auth/guest` · `/auth/signup` · `/auth/login` · `/auth/logout` | session auth (HttpOnly cookie) |
| GET | `/properties` | filters: `purpose, kind, township, q, minPrice, maxPrice, beds, baths, parking, amenity, sort, limit` |
| GET | `/properties/:slug` | property + history + agent + valuation + parcel + **questions** + **registry** + similar + related |
| POST | `/properties` | create listing — **rejects under 60% completeness** |
| GET/POST | `/properties/:slug/questions` | listing Q&A (POST allows guests, capped at 500 chars) |
| POST | `/saved/:id` · `/liked/:id` | toggle save / like (auth) |
| POST | `/ai/search` | `{query}` → `{answer, criteria, results[], total}` |
| POST | `/ai/valuate` | `{slug}` → estimate, range, confidence, drivers, history |
| POST | `/ai/analyse-photo` | `{note, hasPhoto}` → issue, category, priority, actions |
| GET/POST | `/tours` · PATCH `/tours/:id` | tour booking (POST takes `propertyId`) |
| GET/POST | `/reports` | listing + maintenance reports (auth) |
| GET | `/parcels/:id` | parcel + transfer chain |
| GET | `/registry?parcel=` | registry event log, optionally filtered by parcel |
| POST | `/registry/:parcelNo/events` | append a registry desk action (auth) |
| GET | `/fractional` · POST `/fractional/:slug` | fractional offerings + invest |
| GET | `/feed` · `/reels` · `/professionals` · `/verifications` · `/threads` | social + verification surfaces |
| POST | `/compare` | `{slugs:[a,b]}` → items with valuation + pricePerSqft |

## Data Architecture
**Cloudflare D1** (`xpropertyhub-production`, binding `DB`), `--local` mode for development.

Tables (22 in `0001_init.sql`, plus 2 in `0004`): `users`, `sessions`, `agents`, `properties`,
`agent_reviews`, `saved`, `liked`, `tours`, `tour_events`, `reports`, `messages`, `price_history`,
`value_history`, `feed_posts`, `tour_reels`, `professionals`, `verification_tasks`, `parcel_records`,
`parcel_transfers`, `fractional_positions`, `threads`, `chat_messages`, **`property_questions`**,
**`registry_events`**.

Migrations:
- `0001_init.sql` — schema + indexes
- `0002_seed.sql` — 16 Mandalay/MMK properties, 4 agents, reviews, 6 feed posts, 6 reels, 5 pros,
  6 verification tasks, 4 parcels + 5 transfers, 2 fractional positions, 6 threads + 8 messages
- `0003_listing_meta.sql` — 25 wizard columns on `properties` (69 columns total)
- `0004_dossier.sql` — dossier columns (`smart_grid`, `telemetry`, `structure_profile`,
  `ledger_hash`, `legal_classification`, `legal_rights_scope`), `property_questions`,
  `registry_events`, dossier seed for all 16 properties + 5 opening registry entries

Images are local optimised WebP files in `public/static/img/` — no hotlinking, no stock licensing risk.

## AI implementation note
The AI features are **deterministic, server-side engines** in `src/lib/ai.ts`, not calls to an
external LLM. The sandbox LLM proxy returns `free_plan_block` on this plan, so instead of shipping
canned text the app does real work at the edge:
- `parseCriteria()` — plain English → structured filters, including `သိန်း`/`သန်း` currency parsing
- `rankProperties()` — scores listings, returns per-match reasons and a fit score
- `valuate()` — per-sqft (built) or per-acre (land) peers, adjusted for configuration, amenities,
  build age, verification and rating
- `analysePhoto()` — maintenance note → issue / category / location / priority / actions

Swapping in a real model later only needs the four function bodies replaced.

## User Guide
1. Open the preview → tap through onboarding → **Continue as guest** (or sign up).
2. **Explore**: pan the gold-pin map, tap a pin or a card → **property detail**.
3. On the detail page: tap photo thumbnails to switch the hero, expand **Futuristic & Legally Valid
   Specs**, ask a question in **Questions**, or tap **Report a problem · မှတ်တမ်းတင်ရန်**.
4. Tap the **Digital Parcel Ref** card (or `?tab=registry`) for ownership chain, Mapa reference and
   the registry event log — log a desk action from there.
5. **New** (bottom bar) for the 12-step listing wizard; land listings show the 12-type classification
   grid and rights that change with the land type.
6. **Dash** for portfolio, saved, tours, fractional and parcels; **Ask AI** for natural-language search.

Deep links: `?tab=explore|feed|tours|directory|verifications|ai|dashboard|queries|newlisting|registry`,
`?p=<slug>`, `?screen=onboard`.

## Deployment
- **Platform**: Cloudflare Pages
- **Status**: ⏸ **Not deployed — blocked at account level**
  - `gsk hosted deploy` → `free_plan_block` (needs a paid plan or ≥500 credits)
  - `setup_cloudflare_api_key` → no Cloudflare API token configured
- **Stack**: Hono 4 + TypeScript + Vite + Cloudflare D1 + vanilla ES-module frontend (no framework)
- **Last Updated**: 2026-11-21

### Local commands
```bash
npm run build                                                   # vite build → dist/
pm2 start ecosystem.config.cjs                                  # wrangler pages dev on :3000
npx wrangler d1 migrations apply xpropertyhub-production --local
```

> `wrangler d1 execute` hangs in this sandbox — query the local DB with Python `sqlite3` against
> `.wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite` (excluding `metadata.sqlite`) instead.

## Not yet implemented
- Production deploy (blocked — see above)
- Real Cloudflare D1 instance — `database_id` in `wrangler.jsonc` is a placeholder
- Third-party SSO (Google/Apple sign in as guest)
- Photo/document uploads stored as sample paths, not persisted to R2
- Top-up / PRO membership modal (adds a wallet flow; deferred to keep this round additive)
- Registry event `actor_name` resolution (currently falls back to the user id)

## Next steps
1. Unblock deployment: upgrade the Genspark plan **or** add a Cloudflare API token in the Deploy panel.
2. `npx wrangler d1 create xpropertyhub-production` → paste the id into `wrangler.jsonc` →
   `npx wrangler d1 migrations apply xpropertyhub-production --remote`.
3. Optional: swap the rule-based AI engine for a real LLM call in `src/lib/ai.ts`; persist report
   photos and listing documents to R2.
