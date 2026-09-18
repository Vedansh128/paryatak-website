import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type Business = Database["public"]["Tables"]["businesses"]["Row"];
export type Experience = Database["public"]["Tables"]["experiences"]["Row"];
export type EmergencyContact = Database["public"]["Tables"]["emergency_contacts"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];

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

export const listExperiences = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient(
    process.env["SUPABASE_URL"],
    process.env["SUPABASE_PUBLISHABLE_KEY"],
  )
    .from("experiences")
    .select("*")
    .eq("is_active", true)
    .order("rating", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Experience[];
});

export const listBusinesses = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient(
    process.env["SUPABASE_URL"],
    process.env["SUPABASE_PUBLISHABLE_KEY"],
  )
    .from("businesses")
    .select("*")
    .order("rating", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Business[];
});

export const listEmergencyContacts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient(
    process.env["SUPABASE_URL"],
    process.env["SUPABASE_PUBLISHABLE_KEY"],
  )
    .from("emergency_contacts")
    .select("*")
    .order("destination_name", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as EmergencyContact[];
});

export const listReviews = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient(
    process.env["SUPABASE_URL"],
    process.env["SUPABASE_PUBLISHABLE_KEY"],
  )
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Review[];
});
