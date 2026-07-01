"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useTripStore } from "@/lib/store";
import { TopNav } from "@/components/top-nav";
import { MapPanel } from "@/components/map-panel";
import { ACTIVITY_META, formatDateRange, formatDayLabel, formatMoney, time12, minutesToTime } from "@/lib/utils";
import type { ActivityType } from "@/lib/types";
import { downloadICS, googleCalendarLink } from "@/lib/calendar";
import {
  MapPin,
  Users,
  CalendarDays,
  Wallet,
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Printer,
  CalendarPlus,
  Download,
  Backpack,
  Clock,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

const TYPES: ActivityType[] = [
  "attraction",
  "food",
  "cafe",
  "hidden-gem",
  "nature",
  "shopping",
  "nightlife",
  "transport",
  "hotel",
  "other",
];

export default function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { trips, hydrated, reorderActivity, removeActivity, addActivity, togglePacked } = useTripStore();
  const trip = trips.find((t) => t.id === id);

  const [activeDay, setActiveDay] = useState(0);
  const [adding, setAdding] = useState(false);

  const totals = useMemo(() => {
    if (!trip) return { total: 0, perDay: [] as number[] };
    const perDay = trip.days.map((d) => d.activities.reduce((s, a) => s + (a.cost || 0), 0));
    return { total: perDay.reduce((s, n) => s + n, 0), perDay };
  }, [trip]);

  if (!hydrated) {
    return (
      <div className="min-h-screen">
        <TopNav />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="card h-40 animate-pulse bg-white/5" />
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen">
        <TopNav />
        <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
          <h1 className="text-2xl font-bold">Trip not found</h1>
          <p className="mt-2 text-slate-400">This trip may have been deleted or was saved on another device.</p>
          <Link href="/dashboard" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" /> Back to My Trips
          </Link>
        </div>
      </div>
    );
  }

  const day = trip.days[activeDay];
  const budgetPct = trip.budget > 0 ? Math.min(100, Math.round((totals.total / trip.budget) * 100)) : 0;
  const overBudget = totals.total > trip.budget && trip.budget > 0;

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="card overflow-hidden">
          <div className="aurora relative p-6 sm:p-8">
            <Link href="/dashboard" className="mb-3 inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white no-print">
              <ArrowLeft className="h-3.5 w-3.5" /> My Trips
            </Link>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-teal-200">
                  <MapPin className="h-4 w-4" /> {trip.destination}
                </div>
                <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">{trip.title}</h1>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" /> {formatDateRange(trip.startDate, trip.endDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4" /> {trip.travelers} {trip.travelers === 1 ? "traveler" : "travelers"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Wallet className="h-4 w-4" /> {formatMoney(trip.budget, trip.currency)} budget
                  </span>
                </div>
              </div>
              {/* Export toolbar */}
              <div className="flex flex-wrap gap-2 no-print">
                <button onClick={() => downloadICS(trip)} className="btn-ghost">
                  <Download className="h-4 w-4" /> .ics
                </button>
                <button onClick={() => window.print()} className="btn-ghost">
                  <Printer className="h-4 w-4" /> Print / PDF
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Budget bar */}
        <div className="card mt-6 p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-200">Estimated spend</span>
            <span className={overBudget ? "font-semibold text-red-300" : "font-semibold text-teal-200"}>
              {formatMoney(totals.total, trip.currency)} / {formatMoney(trip.budget, trip.currency)}
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full ${overBudget ? "bg-red-400" : "bg-gradient-to-r from-teal to-orange"}`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
          {overBudget && (
            <p className="mt-2 text-xs text-red-300">
              You&apos;re over budget by {formatMoney(totals.total - trip.budget, trip.currency)}. Consider trimming a few paid activities.
            </p>
          )}
        </div>

        {/* Day tabs */}
        <div className="scrollbar-thin mt-6 flex gap-2 overflow-x-auto pb-1 no-print">
          {trip.days.map((d, i) => (
            <button
              key={d.id}
              onClick={() => setActiveDay(i)}
              className={`shrink-0 rounded-xl border px-4 py-2.5 text-left transition-colors ${
                i === activeDay ? "border-teal/40 bg-teal/15" : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <div className="text-xs text-slate-400">Day {i + 1}</div>
              <div className="text-sm font-semibold">{d.weather?.emoji} {d.title}</div>
            </button>
          ))}
        </div>

        {/* Day content */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Timeline */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{formatDayLabel(day.date)}</h2>
                <p className="text-sm text-slate-400">{day.summary}</p>
              </div>
              {day.weather && (
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-center text-xs text-slate-300">
                  <div className="text-lg">{day.weather.emoji}</div>
                  {day.weather.high}° / {day.weather.low}°
                </div>
              )}
            </div>

            <div className="space-y-3">
              {day.activities.map((a, i) => {
                const meta = ACTIVITY_META[a.type];
                const end = minutesToTime(a.startTime, a.durationMin);
                return (
                  <div key={a.id} className="card group p-4">
                    <div className="flex gap-3">
                      <div className="flex flex-col items-center gap-1 pt-0.5">
                        <span className={`flex h-9 w-9 items-center justify-center rounded-lg text-base ${meta.color}`}>
                          {meta.emoji}
                        </span>
                        <div className="flex flex-col gap-0.5 no-print">
                          <button
                            onClick={() => reorderActivity(trip.id, day.id, i, i - 1)}
                            disabled={i === 0}
                            className="text-slate-500 hover:text-teal-300 disabled:opacity-30"
                            aria-label="Move earlier"
                          >
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => reorderActivity(trip.id, day.id, i, i + 1)}
                            disabled={i === day.activities.length - 1}
                            className="text-slate-500 hover:text-teal-300 disabled:opacity-30"
                            aria-label="Move later"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold leading-tight">{a.title}</h3>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {time12(a.startTime)}–{time12(end)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {a.location}
                              </span>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {a.cost > 0 && (
                              <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs font-medium text-orange-300">
                                {formatMoney(a.cost, trip.currency)}
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-300">{a.description}</p>
                        <div className="mt-2 flex items-center gap-3 no-print">
                          <a
                            href={googleCalendarLink(day, a)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-teal-300"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" /> Add to Calendar
                          </a>
                          <button
                            onClick={() => removeActivity(trip.id, day.id, a.id)}
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {day.activities.length === 0 && (
                <div className="card p-8 text-center text-sm text-slate-400">No activities yet for this day.</div>
              )}

              {adding ? (
                <AddActivityForm
                  onCancel={() => setAdding(false)}
                  onAdd={(payload) => {
                    addActivity(trip.id, day.id, payload);
                    setAdding(false);
                  }}
                />
              ) : (
                <button onClick={() => setAdding(true)} className="btn-ghost w-full justify-center no-print">
                  <Plus className="h-4 w-4" /> Add activity
                </button>
              )}
            </div>
          </div>

          {/* Right: map + packing */}
          <div className="space-y-6">
            <MapPanel day={day} />

            <div className="card p-5">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Backpack className="h-5 w-5 text-teal-200" /> Packing list
              </h3>
              <div className="mt-3 space-y-1.5">
                {trip.packingList.map((p) => (
                  <label key={p.id} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-white/5">
                    <input
                      type="checkbox"
                      checked={p.packed}
                      onChange={() => togglePacked(trip.id, p.id)}
                      className="h-4 w-4 rounded border-white/20 bg-transparent accent-teal"
                    />
                    <span className={`flex-1 text-sm ${p.packed ? "text-slate-500 line-through" : "text-slate-200"}`}>
                      {p.label}
                    </span>
                    <span className="text-[11px] text-slate-500">{p.category}</span>
                  </label>
                ))}
              </div>
            </div>

            {trip.prompt && (
              <div className="card p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-300">
                  <Sparkles className="h-4 w-4 text-orange-300" /> Original request
                </h3>
                <p className="mt-2 text-sm italic text-slate-400">“{trip.prompt}”</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function AddActivityForm({
  onAdd,
  onCancel,
}: {
  onAdd: (payload: {
    title: string;
    type: ActivityType;
    description: string;
    startTime: string;
    durationMin: number;
    cost: number;
    location: string;
  }) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ActivityType>("attraction");
  const [startTime, setStartTime] = useState("12:00");
  const [durationMin, setDurationMin] = useState(60);
  const [cost, setCost] = useState(0);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  return (
    <div className="card space-y-3 p-4 no-print">
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Activity title" className="input sm:col-span-2" />
        <select value={type} onChange={(e) => setType(e.target.value as ActivityType)} className="input capitalize">
          {TYPES.map((t) => (
            <option key={t} value={t} className="capitalize">
              {ACTIVITY_META[t].emoji} {ACTIVITY_META[t].label}
            </option>
          ))}
        </select>
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="input" />
        <div className="grid grid-cols-3 gap-2">
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="input" />
          <input
            type="number"
            min={15}
            step={15}
            value={durationMin}
            onChange={(e) => setDurationMin(Number(e.target.value))}
            className="input"
            title="Minutes"
          />
          <input type="number" min={0} value={cost} onChange={(e) => setCost(Number(e.target.value))} className="input" title="Cost" />
        </div>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes / description"
          className="input"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="btn-ghost">
          Cancel
        </button>
        <button
          onClick={() => title.trim() && onAdd({ title, type, description, startTime, durationMin, cost, location })}
          disabled={!title.trim()}
          className="btn-primary"
        >
          Add
        </button>
      </div>
    </div>
  );
}
