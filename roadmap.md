# PARYATAK roadmap

## Phase 1 — Foundation (done)
- Design system, dark premium theme, navbar/footer, destinations data + images
- Home, Explore, Hidden Gems, Destination detail

## Phase 2 — Accounts & core flows (done)
- Auth with roles, profiles/user_roles, favourites, trips, AI planner + budget maths
- Experiences, experience detail, booking requests, emergency contacts

## Phase 3 — Dashboards & smart features (done)
- Business dashboard (listings, experiences, bookings, reviews)
- Admin dashboard (stats, verification, review moderation)
- Weather (live key optional, demo fallback), local guide chat, map + route builder

## Phase 4 — Polish (done)
- Dark premium re-theme across all pages, eyebrow section labels, pill nav
- "What visitors say" review summary (AI with plain aggregation fallback)
- Weather-aware home section
- Mobile pass on dashboards and tables (2-col stat grids, scrollable tables)
- Itinerary variety: per-slot notes, free hidden gems cost ₹0
- Admin verification table sorts pending first

## Phase 5 — Theme controls (done)
- Teal-and-amber opening glow shared across every page
- Brighter PARYATAK compass mark and wordmark
- Persistent light/dark theme switch in desktop and mobile navigation

## Verified end to end (Playwright)
- Tourist: plan Jaipur 4 days / 3 travellers / ₹15,000 → itinerary + budget → save → My Trips
- Booking: tourist requests Old City Heritage Walk → host sees Pending → Accept → Accepted
- Admin: verify a pending business → verified count increases, badge shows publicly
- All routes load, no console errors, mobile layouts checked at 390px

## Demo logins (development only)
tourist@paryatak.demo / business@paryatak.demo / admin@paryatak.demo — Password123!

## Phase 6 — Chat widget & performance (done)
- Floating chat assistant fixed on every page, opens in-site panel (iframe loads only on open)
- Moderate crowd badge now uses readable amber text
- Destination and hero photos recompressed (5.9MB → 3.5MB), hero preloaded, images lazy/async
