# Running PARYATAK without the backend

## First, the current state

I checked: the project's backend (Lovable Cloud) is still connected and responding normally, and the site's saved data, logins, bookings and admin area all still read from it. So nothing is broken right now. If you disconnected it from the Cloud settings, that action is permanent and all stored data (accounts, trips, favourites, bookings, reviews) is gone.

Because you skipped the questions, this plan assumes what you said at face value: you want PARYATAK to work with no backend at all.

## What the site keeps

Everything a visitor browses stays, served from data built into the site itself:

- Home page with popular destinations and hidden gems
- Explore, destination detail pages, hidden gems, with crowd and cost info
- Experiences list and experience detail pages
- AI trip planner (day-by-day itinerary and budget from the built-in destination data)
- Map with directions and smart route
- Local guide chat and the chat assistant bubble
- Emergency contacts, including the national numbers
- Weather panel (live if a weather key is present, otherwise the demo reading it already shows)

## What changes

- **Accounts go away.** No sign in, register or profile page. The sign-in link is removed from the menu.
- **Saved trips and favourites move into the visitor's own browser.** They still work on that device, but they are not shared between devices and are lost if the visitor clears their browser.
- **Booking requests, reviews, business dashboard and admin dashboard are removed.** Those need real accounts and a shared database; without a backend there is nowhere for a host or admin to receive anything. Experience pages instead show the host's contact details so a visitor can call directly.
- Existing reviews shown on destination pages are replaced by the same "What visitors say" card built from the seeded review text bundled with the site, with no way to add new ones.

This is the honest trade-off: a backend-free PARYATAK is a great showcase and demo site, but it can no longer support the three-role flows (tourist books, host accepts, admin verifies) from the original brief.

## Technical outline

- Add `src/data/` modules holding the destinations, hidden gems, experiences, businesses, seeded reviews and emergency contacts currently stored in the database, exported as typed arrays.
- Rewrite `destinations.functions.ts`, `catalog.functions.ts`, `review-summary.functions.ts` to read those arrays instead of querying the database; drop the caching layer since data is now static.
- `guide.functions.ts` and `weather.functions.ts` keep working unchanged (they use the AI gateway and OpenWeather, not the database).
- Replace `src/lib/favorites.ts` and trip persistence with `localStorage`-backed helpers; keep the same function names so the pages need only small edits.
- Delete `src/lib/auth.tsx`, `src/routes/auth.tsx`, the whole `src/routes/_authenticated/` folder except a rewritten `my-trips` and `favorites` moved to top-level unauthenticated routes, and `src/integrations/supabase/*`.
- Remove `attachSupabaseAuth` from `src/start.ts`, drop the `@supabase/supabase-js` dependency, and strip the Supabase entries from `.env`.
- Update `Navbar`, `Footer` and `roadmap.md` accordingly; keep every page's own title and description metadata.
- Verify all remaining routes load with no console errors at desktop and mobile widths.
