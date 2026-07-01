import type { ActivityType, TripTemplate } from "./types";

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatMoney(amount: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount)}`;
  }
}

export function formatDateRange(startISO: string, endISO: string): string {
  const s = new Date(startISO + "T00:00:00");
  const e = new Date(endISO + "T00:00:00");
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  if (sameMonth) {
    return `${s.toLocaleDateString("en-US", opts)} – ${e.toLocaleDateString("en-US", { day: "numeric" })}, ${e.getFullYear()}`;
  }
  return `${s.toLocaleDateString("en-US", opts)} – ${e.toLocaleDateString("en-US", { ...opts, year: "numeric" })}`;
}

export function formatDayLabel(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

export function daysBetween(startISO: string, endISO: string): number {
  const s = new Date(startISO + "T00:00:00").getTime();
  const e = new Date(endISO + "T00:00:00").getTime();
  return Math.max(1, Math.round((e - s) / 86_400_000) + 1);
}

export function addDaysISO(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export function minutesToTime(startTime: string, addMin: number): string {
  const [h, m] = startTime.split(":").map(Number);
  const total = h * 60 + m + addMin;
  const nh = Math.floor((total % 1440) / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

export function time12(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${ampm}`;
}

export const ACTIVITY_META: Record<ActivityType, { emoji: string; label: string; color: string }> = {
  attraction: { emoji: "🎡", label: "Attraction", color: "text-sky-400 bg-sky-400/10" },
  food: { emoji: "🍜", label: "Food", color: "text-orange-400 bg-orange-400/10" },
  cafe: { emoji: "☕", label: "Café", color: "text-amber-300 bg-amber-300/10" },
  "hidden-gem": { emoji: "💎", label: "Hidden Gem", color: "text-teal-300 bg-teal-300/10" },
  transport: { emoji: "🚆", label: "Transport", color: "text-slate-300 bg-slate-300/10" },
  hotel: { emoji: "🏨", label: "Stay", color: "text-indigo-300 bg-indigo-300/10" },
  shopping: { emoji: "🛍️", label: "Shopping", color: "text-pink-300 bg-pink-300/10" },
  nature: { emoji: "🌲", label: "Nature", color: "text-green-300 bg-green-300/10" },
  nightlife: { emoji: "🌙", label: "Nightlife", color: "text-purple-300 bg-purple-300/10" },
  other: { emoji: "📍", label: "Other", color: "text-slate-300 bg-slate-300/10" },
};

export const TEMPLATES: TripTemplate[] = [
  {
    id: "honeymoon",
    name: "Honeymoon",
    emoji: "💞",
    description: "Romantic, unhurried, memorable moments for two.",
    travelStyle: "luxury",
    pace: "chill",
    interests: ["romance", "fine dining", "views", "spa"],
    accent: "from-pink-500/20 to-orange-500/20",
  },
  {
    id: "solo",
    name: "Solo Adventure",
    emoji: "🎒",
    description: "Spontaneous, budget-savvy, off the beaten path.",
    travelStyle: "adventure",
    pace: "packed",
    interests: ["hiking", "street food", "culture", "hidden gems"],
    accent: "from-teal-500/20 to-sky-500/20",
  },
  {
    id: "family",
    name: "Family Trip",
    emoji: "👨‍👩‍👧",
    description: "Kid-friendly, balanced, plenty of downtime.",
    travelStyle: "balanced",
    pace: "moderate",
    interests: ["parks", "museums", "family food", "beaches"],
    accent: "from-sky-500/20 to-teal-500/20",
  },
  {
    id: "foodie",
    name: "Foodie Tour",
    emoji: "🍽️",
    description: "Eat your way through the city, one bite at a time.",
    travelStyle: "cultural",
    pace: "moderate",
    interests: ["food", "markets", "cafes", "cooking class"],
    accent: "from-orange-500/20 to-amber-500/20",
  },
];

export const INTEREST_OPTIONS = [
  "food",
  "history",
  "art",
  "nature",
  "nightlife",
  "shopping",
  "architecture",
  "anime",
  "music",
  "beaches",
  "hiking",
  "photography",
  "coffee",
  "museums",
];

export const DIETARY_OPTIONS = ["vegetarian", "vegan", "halal", "kosher", "gluten-free", "no restrictions"];
