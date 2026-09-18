# Restore PARYATAK on Lovable hosting

## Confirmed diagnosis

The screenshot is from a separate Vercel deployment. That copy does not receive PARYATAK's Lovable Cloud connection settings, so the homepage destination loader creates a database client without a URL and crashes with `supabaseUrl is required`.

The Lovable Cloud backend itself is healthy. The homepage layout and `index.tsx` design are not the cause.

## Plan

1. Keep Lovable Cloud as the only supported data and account backend.
2. Harden all public data functions—destinations, experiences, local guide, and review summaries—so missing connection settings produce a controlled error instead of the raw client crash.
3. Make the global account/session setup fail safely, so public pages do not collapse if account initialization is temporarily unavailable.
4. Verify the Lovable preview across Home, Explore, Experiences, sign-in, and one signed-in page, including browser errors and failed requests.
5. Publish the corrected app to the existing Lovable URL: `https://paryatak-website.lovable.app`.

## Deployment note

The Vercel URL shown in the screenshot will remain an unsupported old copy. Visitors should use the Lovable URL, where Cloud storage and authentication are injected automatically.
