# Clean up unused backend code

Your site's features (destinations, experiences, accounts, trips, bookings, reviews, business and admin areas) all still use the backend, so the plan keeps every working feature untouched and only removes code nothing uses.

## What gets removed

- Three backend helper files that no page or feature imports: the admin-level client, the sign-in check for server code, and the scheduled-job helper.
- The sign-in token attacher wired into the app's start-up. No server-side feature requires a signed-in token, so it currently runs an extra session lookup on every server call for nothing. Removing it also makes those calls slightly faster.

## What stays, and why

- The main backend connection used by every page — removing it would break destinations, sign-in, saved trips, favourites, bookings, reviews, the business dashboard and the admin dashboard.
- The saved-session helper and the generated data types, both still in use.
- The backend settings values in the environment file are generated and managed automatically; they are not editable by hand and removing them would break the connection.

## Technical detail

Delete:
- `src/integrations/supabase/client.server.ts` (no importer)
- `src/integrations/supabase/auth-middleware.ts` (no `requireSupabaseAuth` usage anywhere)
- `src/integrations/supabase/cron-auth.ts` (no importer)

Edit `src/start.ts`: drop the `attachSupabaseAuth` import and remove it from `functionMiddleware`, leaving `functionMiddleware: []` off entirely and `requestMiddleware: [errorMiddleware, csrfMiddleware]` unchanged.

Keep `client.ts`, `previewAuthStorage.ts`, `types.ts` and the `.env` entries (all referenced or auto-generated).

Verify afterwards with a typecheck and a browser pass over the home page, explore, a destination page, experiences and the sign-in page, confirming no console errors and that data still loads.
