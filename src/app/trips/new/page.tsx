"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TopNav } from "@/components/top-nav";
import { useTripStore } from "@/lib/store";
import { TEMPLATES, INTEREST_OPTIONS, DIETARY_OPTIONS, addDaysISO } from "@/lib/utils";
import type { GeneratedItinerary, Pace, TravelStyle } from "@/lib/types";
import type { PlannerInput } from "@/lib/planner";
import { Sparkles, Wand2, Loader2, ArrowRight, Settings2, MessageSquare } from "lucide-react";

const STYLES: TravelStyle[] = ["budget", "balanced", "luxury", "adventure", "relaxed", "cultural"];
const PACES: { id: Pace; label: string; hint: string }[] = [
  { id: "chill", label: "Chill", hint: "3 stops/day" },
  { id: "moderate", label: "Moderate", hint: "4 stops/day" },
  { id: "packed", label: "Packed", hint: "5 stops/day" },
];

const EXAMPLES = [
  "5 days in Tokyo in mid July with my wife, love food and anime, budget $3000",
  "A relaxed long weekend in Paris for 2, art and cafés, €1200",
  "7-day family trip to Bali, beaches and nature, mid budget",
];

function NewTripInner() {
  const router = useRouter();
  const params = useSearchParams();
  const addTripFromItinerary = useTripStore((s) => s.addTripFromItinerary);

  const [mode, setMode] = useState<"prompt" | "form">("prompt");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  // Form state
  const today = new Date().toISOString().slice(0, 10);
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState(addDaysISO(today, 30));
  const [endDate, setEndDate] = useState(addDaysISO(today, 33));
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(2500);
  const [currency, setCurrency] = useState("USD");
  const [travelStyle, setTravelStyle] = useState<TravelStyle>("balanced");
  const [pace, setPace] = useState<Pace>("moderate");
  const [interests, setInterests] = useState<string[]>([]);
  const [dietary, setDietary] = useState<string[]>([]);

  // Apply a template from the query string.
  useEffect(() => {
    const tplId = params.get("template");
    if (!tplId) return;
    const tpl = TEMPLATES.find((t) => t.id === tplId);
    if (tpl) {
      setMode("form");
      setTravelStyle(tpl.travelStyle);
      setPace(tpl.pace);
      setInterests(tpl.interests.filter((i) => INTEREST_OPTIONS.includes(i)));
    }
  }, [params]);

  function toggle(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  async function generate() {
    setLoading(true);
    setError(null);
    setStatus("Reading your request…");

    const body =
      mode === "prompt"
        ? { prompt }
        : {
            destination,
            startDate,
            endDate,
            travelers,
            budget,
            currency,
            travelStyle,
            pace,
            interests,
            dietary,
            prompt: prompt || undefined,
          };

    try {
      setStatus("Designing your itinerary…");
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Generation failed");
      const data: { itinerary: GeneratedItinerary; input: PlannerInput } = await res.json();

      setStatus("Saving your trip…");
      const id = addTripFromItinerary(data.itinerary, data.input, {
        travelStyle: mode === "form" ? travelStyle : (data.input.travelStyle as TravelStyle),
        pace: mode === "form" ? pace : data.input.pace,
        interests: mode === "form" ? interests : data.input.interests,
        dietary: mode === "form" ? dietary : data.input.dietary,
        travelers: data.input.travelers,
        budget: data.input.budget,
        prompt: mode === "prompt" ? prompt : undefined,
      });
      router.push(`/trips/${id}`);
    } catch (e) {
      setError("Something went wrong generating your trip. Please try again.");
      setLoading(false);
    }
  }

  const canSubmit = mode === "prompt" ? prompt.trim().length > 8 : destination.trim().length > 1;

  return (
    <div className="min-h-screen">
      <TopNav />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Plan a new trip</h1>
          <p className="mt-2 text-slate-400">Describe it in your own words, or use the smart form.</p>
        </div>

        {/* Mode toggle */}
        <div className="mx-auto mt-8 flex w-full max-w-xs rounded-xl border border-white/10 bg-ink-850 p-1">
          <button
            onClick={() => setMode("prompt")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              mode === "prompt" ? "bg-teal text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            <MessageSquare className="h-4 w-4" /> Describe
          </button>
          <button
            onClick={() => setMode("form")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              mode === "form" ? "bg-teal text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            <Settings2 className="h-4 w-4" /> Smart form
          </button>
        </div>

        <div className="card mt-6 p-6 sm:p-8">
          {mode === "prompt" ? (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Tell us about your trip</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                placeholder="e.g. 5 days in Tokyo in mid July with my wife, love food and anime, budget $3000"
                className="input resize-none"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setPrompt(ex)}
                    className="chip-off"
                  >
                    <Sparkles className="h-3 w-3 text-orange-300" /> {ex.slice(0, 34)}…
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">Destination</label>
                  <input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Tokyo, Paris, Bali…"
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">Start date</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">End date</label>
                  <input type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} className="input" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-300">Travelers</label>
                  <input
                    type="number"
                    min={1}
                    value={travelers}
                    onChange={(e) => setTravelers(Math.max(1, Number(e.target.value)))}
                    className="input"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-slate-300">Budget</label>
                    <input
                      type="number"
                      min={0}
                      value={budget}
                      onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-300">Cur.</label>
                    <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input">
                      {["USD", "EUR", "GBP", "JPY", "IDR", "AUD", "CAD"].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Travel style</label>
                <div className="flex flex-wrap gap-2">
                  {STYLES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setTravelStyle(s)}
                      className={travelStyle === s ? "chip-on capitalize" : "chip-off capitalize"}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Pace</label>
                <div className="grid grid-cols-3 gap-2">
                  {PACES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPace(p.id)}
                      className={`rounded-xl border px-3 py-2.5 text-center transition-colors ${
                        pace === p.id ? "border-teal/40 bg-teal/15 text-teal-200" : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      <div className="text-sm font-semibold">{p.label}</div>
                      <div className="text-[11px] opacity-70">{p.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Interests</label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((i) => (
                    <button
                      key={i}
                      onClick={() => toggle(interests, setInterests, i)}
                      className={interests.includes(i) ? "chip-on capitalize" : "chip-off capitalize"}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Dietary needs</label>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_OPTIONS.map((d) => (
                    <button
                      key={d}
                      onClick={() => toggle(dietary, setDietary, d)}
                      className={dietary.includes(d) ? "chip-on capitalize" : "chip-off capitalize"}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-300">{error}</p>}

          <button onClick={generate} disabled={!canSubmit || loading} className="btn-primary mt-6 w-full py-3 text-base">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> {status}
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" /> Generate itinerary <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">
            Uses AI when a Gemini key is configured — otherwise our built-in offline planner. Always free.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function NewTripPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <NewTripInner />
    </Suspense>
  );
}
