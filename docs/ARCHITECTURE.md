# TripForge — Architecture Notes

This document goes a level deeper than the README for contributors.

## Design goals

1. **Works with zero configuration.** No account, no API key, no database server. A first-time
   visitor can generate a real, useful itinerary in seconds.
2. **Progressive enhancement.** Optional keys (Gemini, Google Maps) upgrade the experience but are
   never required. Every enhanced path has a free fallback.
3. **Source-agnostic UI.** The frontend consumes one `GeneratedItinerary` contract regardless of
   whether it was produced by Gemini or the offline planner.

## Request flow: generating an itinerary

```
Client (trips/new)
  └─ POST /api/generate { prompt } or { destination, dates, … }
       └─ coerceInput(): parsePrompt(prompt) merged with any explicit form fields
            └─ tryGemini(input)                # only if GEMINI_API_KEY is set
                 ├─ success → validated + date-normalized GeneratedItinerary (source:"gemini")
                 └─ null/throws ↓
            └─ generateItineraryOffline(input) # deterministic fallback (source:"offline")
       └─ 200 { itinerary, input }
Client
  └─ addTripFromItinerary() → assigns uids, builds packing items, owner participant
       └─ Zustand persist → localStorage → redirect to /trips/[id]
```

### Why REST (not the Gemini SDK)?

To keep the dependency tree tiny and the free-tier story clean, the API route calls Gemini via a
plain `fetch` to `generativelanguage.googleapis.com` using `responseMimeType: "application/json"`.
This avoids shipping an SDK and makes the fallback path trivial: any non-OK response, timeout, or
JSON parse failure simply returns `null` and the offline planner takes over.

## The offline planner (`src/lib/planner.ts`)

- A curated **city bank** holds real POIs (name, type, duration, per-person cost, coordinates, tags)
  for Tokyo, Paris, New York, Rome, Barcelona and Bali.
- Unknown destinations get a believable **generic city** (old town, market, museum, viewpoint, …).
- POIs are **scored against the user's interests**, sorted, then distributed across days based on
  **pace** (chill = 3/day, moderate = 4, packed = 5).
- Each day gets a theme, a weather stub, and activities laid out from 09:00 with travel buffers.
- `generatePackingList()` tailors items to interests (hiking, beaches, photography) and style.

Because it's deterministic and pure, it's fast, testable, and never rate-limited.

## State & persistence (`src/lib/store.ts`)

- **Zustand** store with the `persist` middleware writing to `localStorage` under
  `tripforge-store`.
- A `hydrated` flag (set via `onRehydrateStorage`) lets pages show skeletons until the client store
  is ready, avoiding SSR/CSR mismatch.
- All mutations (`reorderActivity`, `addActivity`, `updateActivity`, `removeActivity`,
  `togglePacked`) are immutable and bump `updatedAt`.

## Calendar export (`src/lib/calendar.ts`)

- `tripToICS()` builds an RFC-5545 `VCALENDAR` with one `VEVENT` per activity, each with a
  `-PT30M` display alarm, using floating local times. Lines are folded at 74 octets.
- `downloadICS()` triggers a client-side Blob download — no server, no OAuth.
- `googleCalendarLink()` builds a `calendar.google.com/render` URL with pre-filled fields.

## Maps (`src/lib/maps.ts`, `src/components/map-panel.tsx`)

- With `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: renders a **Maps Static API** image with numbered markers
  and a route path (one image per viewed day).
- Without a key: a **styled route preview** (grid + aurora + numbered stops) that links each stop to
  `google.com/maps/search`. A trip-level "Open route in Google Maps" button uses the free
  directions deep-link.

## Styling system

- Tailwind with brand tokens in `tailwind.config.ts` (`teal`, `orange`, `sky`, `ink.*`, glow
  shadows, `fade-up`).
- Reusable component classes in `globals.css` (`.btn-*`, `.card`, `.input`, `.chip-*`).
- Dark-first via `next-themes`. A `@media print` block turns the trip page into a clean printable
  PDF (hides `.no-print`, flattens cards).

## Extending toward Phase 2

Swap the localStorage store for Supabase by implementing the same store interface against the SQL
schema in the README. The domain types in `src/lib/types.ts` already match the table columns, so the
API contract and UI remain unchanged.
