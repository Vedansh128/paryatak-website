# Fix the persistent cloud connection crash

## Confirmed cause

The homepage itself does not directly initialize cloud storage. It triggers two shared startup paths:

- Its destination loader calls server-side catalogue code that reads only runtime connection settings and immediately creates a client without validating them.
- The root layout mounts account/session handling on every page, which initializes the browser client even for signed-out visitors.

The Lovable Cloud backend is healthy and the required setting names exist in the project, so the remaining failure is how those settings are resolved in the deployed build—not the destination page markup or stored data.

## Changes

1. Centralize public cloud-client configuration so server-side destination, experience, guide, and review reads resolve the deployed runtime settings consistently, with the safe browser-build values as a fallback.
2. Replace the unchecked client creation that currently produces `supabaseUrl is required` with an explicit configuration check and a controlled application error.
3. Make the global account provider handle initialization failure without crashing public pages; signed-out browsing should remain available while account actions show a clear retryable error.
4. Keep the existing Lovable Cloud tables, accounts, trips, favourites, bookings, reviews, business tools, and admin tools unchanged.
5. Verify the homepage, Explore, Experiences, sign-in, and an authenticated page in the running preview, checking browser errors and failed requests.

## Technical notes

- No changes to `index.tsx` content or design are needed; its loader only exposes the shared connection problem.
- Publishable cloud settings are safe for browser use; private service credentials will not be added or exposed.
- The fix will cover every client-construction call, not only the first failing homepage request.
