# Remove Supabase completely — make PARYATAK self-contained

## Why

The Supabase connector was disconnected, so the published site no longer receives its connection settings. Any code that touches the Supabase client now crashes with `supabaseUrl is required`. Since you want Supabase gone, the site will be rebuilt to run entirely from its own built-in data — no database, no accounts.

## What changes for visitors

- **Browsing works exactly as before** — all 34 destinations, hidden gems, experiences, photos, weather, map, AI planner, local-guide chat, emergency numbers. Same pages, same design.
- **Sign-in is removed** — no login/register page, no account menu.
- **Saving trips and favourites now happens on the visitor's own device** (browser storage). "My Trips" and "Favourites" still work, including viewing, editing and deleting trips, without any account.
- **Booking requests are replaced by "Contact the host"** on each experience — the host's phone/email is shown so travellers can book directly. (A booking system needs a database, so it cannot survive without one.)
- **Reviews** — the real reviews already collected stay visible as built-in content; the "write a review" form is removed.
- **Business and admin areas are removed** — they existed to manage the database, which no longer exists.

## Technical steps

1. **Export the data before deleting anything**: rebuild local TypeScript data files from the existing seed SQL (destinations, hidden gems, experiences, businesses, emergency contacts, reviews) into `src/data/`.
2. **Delete all Supabase code**: `src/integrations/supabase/`, `supabase/` config folder, Supabase entries in `.env`, the `@supabase/supabase-js` package.
3. **Remove auth**: delete `src/lib/auth.tsx`, the `/auth` page, and the whole `_authenticated/` area (business + admin dashboards). Remove AuthProvider from the root and sign-in items from the navbar/footer.
4. **Rewrite data functions** (`destinations.functions.ts`, `catalog.functions.ts`, `review-summary.functions.ts`) to read from the local data files instead of the database. Keep the 30-minute catalogue cache and image optimisation.
5. **Trips & favourites to the device**: new small storage helpers using localStorage; My Trips, trip detail and favourites pages become public routes reading from it. The AI planner "Save trip" button saves there.
6. **Experience pages**: booking form replaced with a "Contact host" card (phone + email); reviews shown from built-in data.
7. **Keep working unchanged**: weather (with demo fallback), local-guide chat, map/directions, chatbot widget, theme switch.
8. **Verify**: typecheck, then a browser pass over every page (home, explore, destination, hidden gems, planner, save trip → My Trips, experiences, favourites, emergency, map, guide) confirming no errors and no `supabase` references remain.

## Result

A fully self-contained PARYATAK: faster (no backend round-trips), no sign-in friction, nothing that can break when a connector is removed. The trade-off: bookings, user accounts, business/admin management and cross-device sync are gone, and any data previously stored in the database beyond the seeded content will be lost.
