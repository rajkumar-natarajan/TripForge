import type { GeoPoint } from "./types";

// Google Maps helpers. Everything degrades gracefully when no API key is set:
// the app shows a styled route list and links out to google.com/maps instead of
// embedding the paid JS SDK.

export function hasMapsKey(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY);
}

export function staticMapUrl(points: GeoPoint[], width = 640, height = 360): string | null {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key || points.length === 0) return null;
  const markers = points
    .map((p, i) => `markers=color:0x0F766E%7Clabel:${i + 1}%7C${p.lat},${p.lng}`)
    .join("&");
  const path = `path=color:0xF97316AA%7Cweight:3%7C${points.map((p) => `${p.lat},${p.lng}`).join("%7C")}`;
  return `https://maps.googleapis.com/maps/api/staticmap?size=${width}x${height}&scale=2&${markers}&${path}&key=${key}`;
}

// A no-key directions/search link that always works.
export function mapsSearchLink(query: string, coords?: GeoPoint): string {
  if (coords) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function directionsLink(points: GeoPoint[]): string {
  if (points.length < 2) return "#";
  const origin = points[0];
  const destination = points[points.length - 1];
  const waypoints = points.slice(1, -1).map((p) => `${p.lat},${p.lng}`).join("%7C");
  let url = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=transit`;
  if (waypoints) url += `&waypoints=${waypoints}`;
  return url;
}
