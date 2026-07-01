<div align="center">

# 🧭 TripForge

### Build perfect trips in minutes

**AI Itineraries • Live Maps • Zero Stress**

A modern, beautiful, AI-powered trip planner. Describe your trip in plain language and get a
complete, optimized, day-by-day itinerary — with maps, budgets, weather, packing lists, and
one-click calendar export.

Built with **Next.js 15 · TypeScript · Tailwind CSS**. Runs **100% free**, with **no API keys required**.

</div>

---

## ✨ Why TripForge

TripForge is designed around one principle: **it should just work — instantly, beautifully, and for free.**

- 🆓 **Zero-key by default** — a built-in, deterministic offline planner generates real itineraries for popular destinations (Tokyo, Paris, New York, Rome, Barcelona, Bali) and a smart generic planner for anywhere else. No sign-up, no credit card, no quota.
- 🤖 **AI when you want it** — drop in a free Gemini API key and TripForge automatically upgrades to Gemini-generated itineraries, falling back to offline on any error.
- 🗺️ **Maps that degrade gracefully** — add a Google Maps key for static route maps, or enjoy the elegant built-in route preview + one-tap "Open in Google Maps" links that always work.
- 📅 **Calendar export with no OAuth** — download a universal `.ics` file (with 30-min reminders) or add any activity to Google Calendar via a pre-filled render link.
- 💾 **Private by design** — trips are saved in your browser's `localStorage`. Nothing leaves your device.

> **Constraint honored:** *use only free-tier friendly services.* TripForge ships fully functional with no paid services at all, and every optional integration (Gemini, Google Maps) has a generous free tier.

---

## 🏗️ High-Level Architecture

```
                          ┌─────────────────────────────────────────────┐
                          │                  Browser                     │
                          │                                              │
   Natural language  ───▶ │  Next.js App Router (React 18, Tailwind)     │
   or Smart Form          │   • Landing / Dashboard / New / Trip editor  │
                          │   • Zustand store  ⇄  localStorage (persist) │
                          │   • Client ICS + Google Calendar links       │
                          │   • Map panel (static map OR route preview)  │
                          └───────────────┬──────────────────────────────┘
                                          │  POST /api/generate
                                          ▼
                          ┌─────────────────────────────────────────────┐
                          │        Next.js Route Handler (Node)          │
                          │                                              │
                          │   parsePrompt()  ─ merges NL + form input    │
                          │        │                                     │
                          │        ▼                                     │
                          │   GEMINI_API_KEY set?                        │
                          │     ├─ yes ─▶ Gemini REST  ──(on error)──┐   │
                          │     └─ no  ─────────────────────────────┐│   │
                          │                                          ▼▼   │
                          │              generateItineraryOffline()      │
                          │        (curated city bank + generic planner) │
                          └───────────────┬──────────────────────────────┘
                                          │  GeneratedItinerary (JSON)
                                          ▼
                                 Saved to Zustand ⇄ localStorage
```

**Key idea:** the API route returns the *same* `GeneratedItinerary` shape whether it came from Gemini or the offline planner, so the entire UI is source-agnostic.

---

## 📁 Folder Structure

```
TripForge/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout, fonts, dark-first theme
│   │   ├── globals.css             # Tailwind layers + brand components
│   │   ├── page.tsx                # Landing (hero, features, how-it-works)
│   │   ├── dashboard/page.tsx      # "My Trips" + templates
│   │   ├── trips/
│   │   │   ├── new/page.tsx        # NL prompt + smart form → /api/generate
│   │   │   └── [id]/page.tsx       # Itinerary editor (timeline, map, budget…)
│   │   └── api/
│   │       ├── generate/route.ts   # Gemini-or-offline itinerary generator
│   │       └── health/route.ts     # Feature/health probe
│   ├── components/
│   │   ├── theme-provider.tsx      # next-themes (dark first)
│   │   ├── logo.tsx  · top-nav.tsx # Brand + navigation
│   │   └── map-panel.tsx           # Static map OR graceful route preview
│   └── lib/
│       ├── types.ts                # Shared domain model
│       ├── planner.ts              # Offline itinerary engine + city bank
│       ├── parsePrompt.ts          # NL → structured trip fields
│       ├── store.ts                # Zustand + persist (localStorage)
│       ├── calendar.ts             # .ics builder + Google Calendar links
│       ├── maps.ts                 # Maps helpers (key-guarded, with fallbacks)
│       └── utils.ts                # Formatting, templates, constants
├── docs/ARCHITECTURE.md            # Deeper technical notes
├── .env.example                    # All-optional keys, documented
└── … config (next, tailwind, tsconfig, postcss)
```

---

## 🗃️ Database Schema (reference)

The MVP persists to `localStorage` (free, zero-infra). When you're ready to add accounts and
collaboration, the model maps cleanly onto **Supabase (free tier)**. Reference SQL:

```sql
-- Supabase / Postgres reference schema (Phase 2+)
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  created_at timestamptz default now()
);

create table trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references users(id) on delete cascade,
  title text not null,
  destination text not null,
  destination_lat double precision,
  destination_lng double precision,
  start_date date not null,
  end_date date not null,
  travelers int not null default 1,
  budget numeric not null default 0,
  currency text not null default 'USD',
  travel_style text not null,
  pace text not null,
  interests text[] default '{}',
  dietary text[] default '{}',
  prompt text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete cascade,
  date date not null,
  title text,
  summary text,
  weather jsonb,
  sort_order int not null
);

create table activities (
  id uuid primary key default gen_random_uuid(),
  day_id uuid references days(id) on delete cascade,
  title text not null,
  type text not null,             -- attraction|food|cafe|hidden-gem|…
  description text,
  start_time text,                -- "09:30"
  duration_min int,
  cost numeric default 0,
  location text,
  lat double precision,
  lng double precision,
  notes text,
  booked boolean default false,
  booking_url text,
  sort_order int not null
);

create table participants (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete cascade,
  name text not null,
  email text,
  role text not null default 'viewer'  -- owner|editor|viewer
);

create table packing_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete cascade,
  label text not null,
  category text,
  packed boolean default false
);
```

The TypeScript source of truth for these shapes lives in [`src/lib/types.ts`](src/lib/types.ts).

---

## 🚦 MVP Feature Priority

**Phase 1 — Shipped in this repo ✅**
- Natural-language + smart-form trip creation
- AI/offline itinerary generation (multi-day, optimized ordering, costs, weather)
- Itinerary editor: reorder, add, edit, remove activities
- Budget tracking (per-activity, per-day, vs. total)
- Map panel (static map or graceful route preview) + directions links
- Packing list generator with check-off
- Calendar export (`.ics` + Google Calendar) and print-to-PDF
- Templates (Honeymoon, Solo, Family, Foodie)
- Dashboard with localStorage persistence — no login required

**Phase 2 — Accounts & collaboration**
- Google OAuth + Supabase Auth (free tier)
- Cloud sync of trips (Supabase Postgres + Realtime)
- Share links (view/edit), comments & voting on activities
- Live Google Maps JS SDK with drag-to-reposition pins

**Phase 3 — Premium delight**
- Flight/hotel suggestions, restaurant reservation links
- Photo journal (Google Photos), trip analytics dashboard
- Offline PWA maps, multi-currency conversion, AI re-planning on the fly

---

## 🔌 Google APIs Integration & Quota Plan

| Capability            | API                              | In this MVP                         | Free-tier notes |
|-----------------------|----------------------------------|-------------------------------------|-----------------|
| Trip intelligence     | **Gemini 1.5 Flash**             | Optional (`GEMINI_API_KEY`)         | Generous free tier; Flash chosen for speed/cost. Falls back to offline planner on error/rate-limit. |
| Maps (visual)         | **Maps Static API**              | Optional (`NEXT_PUBLIC_..._MAPS`)   | Cached `<img>`; 1 request per day-view. Fallback route preview needs **zero** calls. |
| Directions            | **google.com/maps** deep links   | ✅ always on                        | Free — opens the Maps app/site, no API quota. |
| Geocoding             | Coordinates ship with data       | ✅ offline                          | Curated POIs include lat/lng, so **no Geocoding calls** are needed for the MVP. |
| Calendar export       | `.ics` + Calendar render link    | ✅ always on                        | No Calendar API / OAuth — fully client-side. |

**Quota-safety measures already in place:**
- All paid SDKs are **key-guarded** — absent a key, the app uses free fallbacks instead of failing.
- Gemini calls use a **25s timeout** and **strict JSON** response mode, with automatic offline fallback so a quota error never breaks a user's flow.
- Static maps are rendered as plain images (one per viewed day) and skipped entirely without a key.

---

## 🚀 Getting Started

```bash
# 1. Install
npm install

# 2. Run the dev server
npm run dev
# open http://localhost:3000

# 3. Production build
npm run build && npm run start
```

That's it — **no environment variables needed.** The app is fully functional offline.

### Optional: enable AI & live maps

Copy `.env.example` to `.env.local` and add whichever keys you have:

```bash
cp .env.example .env.local
```

```env
# Optional — enables Gemini-generated itineraries
GEMINI_API_KEY=your_free_gemini_key
GEMINI_MODEL=gemini-1.5-flash

# Optional — enables static route maps (else a styled preview is shown)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_maps_key
```

- Get a free Gemini key: https://aistudio.google.com/apikey
- Get a Maps key: https://console.cloud.google.com/ (enable **Maps Static API**)

Restart the dev server after adding keys. Verify status at `GET /api/health`.

---

## 🧰 Tech Stack

- **Next.js 15** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** with a custom brand system (Deep Teal `#0F766E`, Warm Orange `#F97316`, Sky accents, dark-first)
- **Zustand** + `persist` for state and localStorage sync
- **lucide-react** icons, **next-themes** for theming
- **Gemini REST** (no SDK dependency) + a dependency-free offline planner

---

## 📦 Deploy (free tier)

TripForge deploys cleanly to **Vercel's free Hobby tier**:

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. (Optional) add `GEMINI_API_KEY` / `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` as environment variables.
4. Deploy — no build config needed.

It also runs anywhere Node 18+ is available (`npm run build && npm run start`).

---

## 📄 License

MIT — build something wonderful.

<div align="center">
<sub>Made with ☕ and wanderlust · TripForge</sub>
</div>
