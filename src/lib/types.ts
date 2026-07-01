// TripForge domain model — shared across client, store, and the AI API.

export type ActivityType =
  | "attraction"
  | "food"
  | "cafe"
  | "hidden-gem"
  | "transport"
  | "hotel"
  | "shopping"
  | "nature"
  | "nightlife"
  | "other";

export type TravelStyle =
  | "budget"
  | "balanced"
  | "luxury"
  | "adventure"
  | "relaxed"
  | "cultural";

export type Pace = "chill" | "moderate" | "packed";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  description: string;
  startTime: string; // "09:30"
  durationMin: number;
  cost: number; // per the trip currency, for all travelers combined
  location: string; // human-readable place / address
  coords?: GeoPoint;
  notes?: string;
  booked?: boolean;
  bookingUrl?: string;
}

export interface Day {
  id: string;
  date: string; // ISO date "2025-07-14"
  title: string; // e.g. "Old Town & Street Food"
  summary: string;
  weather?: {
    high: number;
    low: number;
    condition: string; // "Sunny", "Rain", ...
    emoji: string;
  };
  activities: Activity[];
}

export interface Participant {
  id: string;
  name: string;
  email?: string;
  role: "owner" | "editor" | "viewer";
}

export interface Trip {
  id: string;
  title: string;
  destination: string;
  destinationCoords?: GeoPoint;
  startDate: string; // ISO
  endDate: string; // ISO
  travelers: number;
  budget: number;
  currency: string; // "USD"
  travelStyle: TravelStyle;
  pace: Pace;
  interests: string[];
  dietary: string[];
  prompt?: string; // original natural-language request
  coverImage?: string;
  days: Day[];
  participants: Participant[];
  packingList: PackingItem[];
  createdAt: number;
  updatedAt: number;
}

export interface PackingItem {
  id: string;
  label: string;
  category: string;
  packed: boolean;
}

export interface TripTemplate {
  id: string;
  name: string;
  emoji: string;
  description: string;
  travelStyle: TravelStyle;
  pace: Pace;
  interests: string[];
  accent: string; // tailwind gradient classes
}

// Shape the AI API returns (plain data, no persistence IDs yet).
export interface GeneratedDay {
  date: string;
  title: string;
  summary: string;
  weather?: Day["weather"];
  activities: Array<Omit<Activity, "id">>;
}

export interface GeneratedItinerary {
  title: string;
  destination: string;
  destinationCoords?: GeoPoint;
  currency: string;
  daysList: GeneratedDay[];
  packingList: Array<Omit<PackingItem, "id" | "packed">>;
  source: "gemini" | "offline";
}
