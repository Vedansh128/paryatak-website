import type { CostBreakdown, ItineraryDay } from "./itinerary";

/**
 * PARYATAK keeps traveller data (trips, favourites, reviews) on the visitor's
 * own device. There is no backend and no account system.
 */

export type FavoriteType = "destination" | "experience" | "business";

export type StoredFavorite = {
  id: string;
  item_type: FavoriteType;
  item_key: string;
  created_at: string;
};

export type StoredTrip = {
  id: string;
  destination_slug: string;
  destination_name: string;
  days: number;
  travelers: number;
  budget: number;
  interests: string[];
  travel_style: string;
  crowd_preference: string;
  start_date: string | null;
  end_date: string | null;
  itinerary: ItineraryDay[];
  cost_breakdown: CostBreakdown;
  estimated_cost: number;
  created_at: string;
};

export type StoredReview = {
  id: string;
  target_type: "destination" | "experience";
  target_key: string;
  rating: number;
  comment: string;
  author: string;
  created_at: string;
};

const KEYS = {
  trips: "paryatak.trips.v1",
  favorites: "paryatak.favorites.v1",
  reviews: "paryatak.reviews.v1",
} as const;

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, rows: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(rows));
  } catch {
    // storage full or blocked — the UI keeps working with in-memory state
  }
}

export function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/* Trips */

export function listTrips(): StoredTrip[] {
  return read<StoredTrip>(KEYS.trips).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getTrip(id: string): StoredTrip | null {
  return listTrips().find((trip) => trip.id === id) ?? null;
}

export function saveTrip(trip: Omit<StoredTrip, "id" | "created_at">): StoredTrip {
  const row: StoredTrip = { ...trip, id: newId(), created_at: new Date().toISOString() };
  write(KEYS.trips, [row, ...read<StoredTrip>(KEYS.trips)]);
  return row;
}

export function updateTrip(id: string, patch: Partial<StoredTrip>) {
  write(
    KEYS.trips,
    read<StoredTrip>(KEYS.trips).map((trip) => (trip.id === id ? { ...trip, ...patch } : trip)),
  );
}

export function deleteTrip(id: string) {
  write(
    KEYS.trips,
    read<StoredTrip>(KEYS.trips).filter((trip) => trip.id !== id),
  );
}

/* Favourites */

export function listFavorites(): StoredFavorite[] {
  return read<StoredFavorite>(KEYS.favorites);
}

export function toggleFavorite(type: FavoriteType, key: string): "added" | "removed" {
  const rows = listFavorites();
  const existing = rows.find((row) => row.item_type === type && row.item_key === key);
  if (existing) {
    write(
      KEYS.favorites,
      rows.filter((row) => row.id !== existing.id),
    );
    return "removed";
  }
  write(KEYS.favorites, [
    { id: newId(), item_type: type, item_key: key, created_at: new Date().toISOString() },
    ...rows,
  ]);
  return "added";
}

/* Reviews */

export function listReviews(): StoredReview[] {
  return read<StoredReview>(KEYS.reviews).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function addReview(review: Omit<StoredReview, "id" | "created_at">): StoredReview {
  const row: StoredReview = { ...review, id: newId(), created_at: new Date().toISOString() };
  write(KEYS.reviews, [row, ...listReviews()]);
  return row;
}

export function deleteReview(id: string) {
  write(
    KEYS.reviews,
    listReviews().filter((row) => row.id !== id),
  );
}
