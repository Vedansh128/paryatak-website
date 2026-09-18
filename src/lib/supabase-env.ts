/**
 * Resolves the PARYATAK cloud data connection settings for server functions.
 *
 * Hosting platforms differ in how they expose variables to the server runtime,
 * so we try the server variables first, then the build-time public variables,
 * and finally the project's own public endpoint. The publishable key is a
 * public, RLS-protected key, so it is safe to keep as a last-resort default.
 */
const FALLBACK_URL = "https://phjiblbmatbqrbyhnwcr.supabase.co";
const FALLBACK_KEY = "sb_publishable_z1xDQKywJhzVNt3a30X0oA_ESIeHVLd";

function fromProcess(name: string): string | undefined {
  try {
    return typeof process !== "undefined" ? process.env?.[name] : undefined;
  } catch {
    return undefined;
  }
}

export function supabaseEnv(): { url: string; key: string } {
  const url =
    fromProcess("SUPABASE_URL") ||
    (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ||
    FALLBACK_URL;
  const key =
    fromProcess("SUPABASE_PUBLISHABLE_KEY") ||
    (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ||
    FALLBACK_KEY;
  return { url, key };
}
