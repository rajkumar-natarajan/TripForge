import Link from "next/link";
import { TopNav } from "@/components/top-nav";
import { Logo } from "@/components/logo";
import {
  Sparkles,
  Map,
  CalendarDays,
  Wallet,
  Route,
  Share2,
  Backpack,
  ArrowRight,
  Wand2,
} from "lucide-react";

const FEATURES = [
  { icon: Sparkles, title: "AI itineraries", body: "Describe your trip in plain language and get a complete day-by-day plan in seconds." },
  { icon: Route, title: "Smart routing", body: "Activities are ordered geographically to minimize backtracking and travel time." },
  { icon: Map, title: "Live maps", body: "Every stop is pinned with routes and one-tap directions — with a beautiful fallback when offline." },
  { icon: Wallet, title: "Budget tracking", body: "See estimated costs per activity and per day, kept within your total budget." },
  { icon: CalendarDays, title: "Calendar export", body: "One-click export to Google Calendar or a universal .ics file with reminders." },
  { icon: Backpack, title: "Packing lists", body: "Auto-generated, tailored to your destination, season, and interests." },
];

const STEPS = [
  { n: "1", title: "Describe your trip", body: "“5 days in Tokyo in July with my wife, love food and anime, budget $3000.”" },
  { n: "2", title: "AI builds the plan", body: "A full, optimized itinerary with maps, timings, costs and a packing list." },
  { n: "3", title: "Refine & export", body: "Drag to reorder, tweak, then export to your calendar or print a PDF." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <TopNav variant="landing" />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="aurora pointer-events-none absolute inset-0 -z-10" />
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300">
              <Wand2 className="h-3.5 w-3.5 text-teal-300" />
              AI Itineraries • Live Maps • Zero Stress
            </div>
            <h1 className="animate-fade-up text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Build{" "}
              <span className="bg-gradient-to-r from-teal-300 via-sky to-orange-400 bg-clip-text text-transparent">
                perfect trips
              </span>{" "}
              in minutes
            </h1>
            <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-lg text-slate-300">
              TripForge turns a single sentence into a complete, optimized travel plan — with maps, budgets,
              weather, packing lists and one-click calendar export. Free, and works with no API keys.
            </p>
            <div className="mt-9 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/trips/new" className="btn-primary px-6 py-3 text-base">
                Plan my trip <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/dashboard" className="btn-ghost px-6 py-3 text-base">
                View my trips
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">No sign-up required — your trips are saved on this device.</p>
          </div>

          {/* Prompt preview card */}
          <div className="mx-auto mt-16 max-w-3xl animate-fade-up">
            <div className="card overflow-hidden p-1.5">
              <div className="rounded-xl bg-ink-900/80 p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-3 w-3 rounded-full bg-red-400/70" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/70" />
                  <span className="h-3 w-3 rounded-full bg-green-400/70" />
                  <span className="ml-2">tripforge — new trip</span>
                </div>
                <div className="mt-4 flex items-start gap-3">
                  <Sparkles className="mt-1 h-5 w-5 shrink-0 text-orange-400" />
                  <p className="text-left text-sm text-slate-200">
                    <span className="text-slate-400">You:</span> A relaxed 4-day foodie trip to Barcelona in
                    September, budget €1800, love markets, architecture and beaches.
                  </p>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-4">
                  {["Day 1 · Gothic Quarter", "Day 2 · Sagrada & Gaudí", "Day 3 · La Boqueria", "Day 4 · Barceloneta"].map(
                    (d) => (
                      <div key={d} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-slate-300">
                        {d}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight">Everything you need, nothing you don&apos;t</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
          Thoughtfully designed to make planning feel effortless — and a little magical.
        </p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6 transition-transform hover:-translate-y-1">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal/20 to-orange/20">
                <f.icon className="h-5 w-5 text-teal-200" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="card overflow-hidden">
          <div className="grid gap-px bg-white/5 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="bg-ink-850 p-8">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-teal to-orange text-sm font-bold text-white">
                  {s.n}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 p-10 text-center sm:p-16">
          <div className="aurora pointer-events-none absolute inset-0 -z-10 opacity-80" />
          <Share2 className="mx-auto h-8 w-8 text-orange-400" />
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Your next adventure starts with a sentence</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Tell TripForge where you want to go. We&apos;ll handle the rest.
          </p>
          <Link href="/trips/new" className="btn-accent mt-8 px-6 py-3 text-base">
            Start planning free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 no-print">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-xs text-slate-500">Built with Next.js · Free-tier friendly · Works offline</p>
        </div>
      </footer>
    </div>
  );
}
