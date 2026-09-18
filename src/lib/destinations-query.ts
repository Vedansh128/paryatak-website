import { queryOptions } from "@tanstack/react-query";
import { getDestination, listDestinations, type Destination } from "./destinations.functions";

export const destinationsQuery = queryOptions({
  queryKey: ["destinations"],
  queryFn: () => listDestinations(),
  staleTime: 5 * 60 * 1000,
});

export const destinationQuery = (slug: string) =>
  queryOptions({
    queryKey: ["destination", slug],
    queryFn: () => getDestination({ data: { slug } }),
    staleTime: 5 * 60 * 1000,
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
