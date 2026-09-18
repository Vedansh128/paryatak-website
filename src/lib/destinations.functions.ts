import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type Destination = Database["public"]["Tables"]["destinations"]["Row"];

const SELECT_COLUMNS =
  "id, slug, name, state, summary, description, image, lat, lng, categories, travel_styles, rating, estimated_cost, recommended_days, crowd_level, crowd_score, best_time, nearby_places, highlights, is_hidden_gem, near_of, distance_note, why_visit, is_free, popularity";

const DESTINATION_CACHE_TTL = 30 * 60 * 1000;
let destinationCache: { expiresAt: number; rows: Destination[] } | null = null;

function optimizedDestination(row: Destination): Destination {
  return {
    ...row,
    image: row.image.startsWith("/images/destinations/")
      ? row.image.replace(/\.jpe?g$/i, ".webp")
      : row.image,
  };
}

function publicClient(url: string | undefined, key: string | undefined) {
  if (!url || !key) {
    throw new Error("PARYATAK cloud data is temporarily unavailable. Please try again shortly.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

/** All destinations and hidden gems, ordered by popularity. */
export const listDestinations = createServerFn({ method: "GET" }).handler(async () => {
  if (destinationCache && destinationCache.expiresAt > Date.now()) {
    return destinationCache.rows;
  }

  const { data, error } = await publicClient(
    process.env["SUPABASE_URL"],
    process.env["SUPABASE_PUBLISHABLE_KEY"],
  )
    .from("destinations")
    .select(SELECT_COLUMNS)
    .order("popularity", { ascending: false });

  if (error) throw new Error(error.message);
  const rows = ((data ?? []) as Destination[]).map(optimizedDestination);
  destinationCache = { expiresAt: Date.now() + DESTINATION_CACHE_TTL, rows };
  return rows;
});

/** A single destination by slug, or null when it does not exist. */
export const getDestination = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => ({ slug: String(input.slug) }))
  .handler(async ({ data }) => {
    const { data: rows, error } = await publicClient(
      process.env["SUPABASE_URL"],
      process.env["SUPABASE_PUBLISHABLE_KEY"],
    )
      .from("destinations")
      .select(SELECT_COLUMNS)
      .eq("slug", data.slug)
      .limit(1);

    if (error) throw new Error(error.message);
    const destination = (rows?.[0] as Destination | undefined) ?? null;
    return destination ? optimizedDestination(destination) : null;
  });
