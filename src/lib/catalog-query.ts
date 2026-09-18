import { queryOptions } from "@tanstack/react-query";
import {
  listBusinesses,
  listEmergencyContacts,
  listExperiences,
  listReviews,
} from "./catalog.functions";

export type { Business, Experience, EmergencyContact, Review } from "./catalog.functions";

export const experiencesQuery = queryOptions({
  queryKey: ["experiences"],
  queryFn: () => listExperiences(),
  staleTime: 60_000,
});

export const businessesQuery = queryOptions({
  queryKey: ["businesses"],
  queryFn: () => listBusinesses(),
  staleTime: 60_000,
});

export const emergencyQuery = queryOptions({
  queryKey: ["emergency"],
  queryFn: () => listEmergencyContacts(),
  staleTime: 300_000,
});

export const reviewsQuery = queryOptions({
  queryKey: ["reviews"],
  queryFn: () => listReviews(),
  staleTime: 30_000,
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
