export type Destination = {
  id: string;
  slug: string;
  name: string;
  state: string;
  summary: string;
  description: string;
  image: string;
  lat: number;
  lng: number;
  categories: string[];
  travel_styles: string[];
  rating: number;
  estimated_cost: number;
  recommended_days: number;
  crowd_level: string;
  crowd_score: number;
  best_time: string;
  nearby_places: string[];
  highlights: string[];
  is_hidden_gem: boolean;
  near_of: string | null;
  distance_note: string | null;
  why_visit: string | null;
  is_free: boolean;
  popularity: number;
};

export type Experience = {
  id: string;
  business_id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  duration: string;
  location: string;
  destination_slug: string | null;
  lat: number | null;
  lng: number | null;
  image: string;
  availability: string;
  rating: number;
};

export type Business = {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  city: string;
  state: string;
  destination_slug: string | null;
  phone: string;
  price_range: string;
  services: string[];
  image: string;
  lat: number | null;
  lng: number | null;
  rating: number;
  verification_status: string;
};

export type EmergencyContact = {
  id: string;
  destination_slug: string;
  destination_name: string;
  state: string;
  police: string;
  hospital: string;
  fire: string;
  women_helpline: string;
  child_helpline: string;
  disaster_management: string;
  tourist_assistance: string;
  is_verified: boolean;
};
