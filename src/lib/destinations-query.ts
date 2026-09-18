import { queryOptions } from "@tanstack/react-query";
import { destinations } from "@/data/destinations";
import type { Destination } from "@/data/types";

/** Serve the smaller WebP copy of each built-in photo when one exists. */
function optimized(row: Destination): Destination {
  return {
    ...row,
    image: row.image.startsWith("/images/destinations/")
      ? row.image.replace(/\.jpe?g$/i, ".webp")
      : row.image,
  };
}

const ALL: Destination[] = [...destinations]
  .sort((a, b) => b.popularity - a.popularity)
  .map(optimized);

export function listDestinations(): Destination[] {
  return ALL;
}

export function getDestination(slug: string): Destination | null {
  return ALL.find((row) => row.slug === slug) ?? null;
}

export const destinationsQuery = queryOptions({
  queryKey: ["destinations"],
  queryFn: async () => listDestinations(),
  staleTime: Infinity,
});

export const destinationQuery = (slug: string) =>
  queryOptions({
    queryKey: ["destination", slug],
    queryFn: async () => getDestination(slug),
    staleTime: Infinity,
  });

export const CATEGORIES = [
  "Heritage",
  "Nature",
  "Adventure",
  "Spiritual",
  "Food",
  "Culture",
  "Beaches",
  "Mountains",
  "Photography",
  "Shopping",
] as const;

export const TRAVEL_STYLES = ["Relaxed", "Balanced", "Fast-paced", "Luxury", "Budget"] as const;

export const CROWD_LEVELS = ["Low", "Moderate", "High"] as const;

export function formatInr(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function crowdTone(level: string) {
  if (level === "Low") return "success" as const;
  if (level === "High") return "destructive" as const;
  return "accent" as const;
}

export type { Destination };
