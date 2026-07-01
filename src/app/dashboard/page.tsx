"use client";

import Link from "next/link";
import { useTripStore } from "@/lib/store";
import { TopNav } from "@/components/top-nav";
import { TEMPLATES } from "@/lib/utils";
import { formatDateRange, formatMoney } from "@/lib/utils";
import { MapPin, Trash2, Plus, Users, CalendarDays, Sparkles } from "lucide-react";

export default function DashboardPage() {
  const { trips, hydrated, deleteTrip } = useTripStore();

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Trips</h1>
            <p className="mt-1 text-slate-400">Your planned adventures, saved right here on this device.</p>
          </div>
          <Link href="/trips/new" className="btn-primary self-start">
            <Plus className="h-4 w-4" /> New trip
          </Link>
        </div>

        {/* Trips */}
        {!hydrated ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card h-48 animate-pulse bg-white/5" />
            ))}
          </div>
        ) : trips.length === 0 ? (
          <div className="mt-10 card flex flex-col items-center justify-center gap-4 p-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal/20 to-orange/20">
              <Sparkles className="h-6 w-6 text-teal-200" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No trips yet</h3>
              <p className="mt-1 text-sm text-slate-400">Start with a template below or plan from scratch.</p>
            </div>
            <Link href="/trips/new" className="btn-primary">
              <Plus className="h-4 w-4" /> Plan your first trip
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((t) => (
              <div key={t.id} className="card group relative overflow-hidden transition-transform hover:-translate-y-1">
                <Link href={`/trips/${t.id}`} className="block p-6">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-teal-300">
                    <MapPin className="h-3.5 w-3.5" /> {t.destination}
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-lg font-semibold">{t.title}</h3>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" /> {formatDateRange(t.startDate, t.endDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {t.travelers}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                      {t.days.length} days
                    </span>
                    <span className="text-sm font-semibold text-orange-300">
                      {formatMoney(t.budget, t.currency)}
                    </span>
                  </div>
                </Link>
                <button
                  aria-label="Delete trip"
                  onClick={() => {
                    if (confirm(`Delete "${t.title}"? This cannot be undone.`)) deleteTrip(t.id);
                  }}
                  className="absolute right-3 top-3 rounded-lg border border-white/10 bg-ink-900/70 p-2 text-slate-400 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Templates */}
        <div className="mt-16">
          <h2 className="text-xl font-bold tracking-tight">Start from a template</h2>
          <p className="mt-1 text-sm text-slate-400">Prefilled styles to get you going faster.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATES.map((tpl) => (
              <Link
                key={tpl.id}
                href={`/trips/new?template=${tpl.id}`}
                className={`card relative overflow-hidden bg-gradient-to-br ${tpl.accent} p-6 transition-transform hover:-translate-y-1`}
              >
                <div className="text-3xl">{tpl.emoji}</div>
                <h3 className="mt-3 text-lg font-semibold">{tpl.name}</h3>
                <p className="mt-1.5 text-sm text-slate-300">{tpl.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {tpl.interests.slice(0, 3).map((i) => (
                    <span key={i} className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-200">
                      {i}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
