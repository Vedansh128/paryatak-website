import { queryOptions } from "@tanstack/react-query";
import { businesses } from "@/data/businesses";
import { experiences } from "@/data/experiences";
import { emergencyContacts } from "@/data/emergency-contacts";

export type { Business, Experience, EmergencyContact } from "@/data/types";

export const experiencesQuery = queryOptions({
  queryKey: ["experiences"],
  queryFn: async () => [...experiences].sort((a, b) => b.rating - a.rating),
  staleTime: Infinity,
});

export const businessesQuery = queryOptions({
  queryKey: ["businesses"],
  queryFn: async () => [...businesses].sort((a, b) => b.rating - a.rating),
  staleTime: Infinity,
});

export const emergencyQuery = queryOptions({
  queryKey: ["emergency"],
  queryFn: async () =>
    [...emergencyContacts].sort((a, b) => a.destination_name.localeCompare(b.destination_name)),
  staleTime: Infinity,
});

export const EXPERIENCE_CATEGORIES = [
  "Local food",
  "Cooking classes",
  "Village tours",
  "Handicrafts",
  "Photography walks",
  "Cultural performances",
  "Local guides",
  "Adventure",
  "Traditional art",
] as const;

export const NATIONAL_NUMBERS = [
  { label: "All emergencies", number: "112" },
  { label: "Ambulance", number: "108" },
  { label: "Child helpline", number: "1098" },
] as const;
