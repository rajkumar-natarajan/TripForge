import { NextRequest, NextResponse } from "next/server";
import type { GeneratedItinerary, GeneratedDay } from "@/lib/types";
import { generateItineraryOffline, generatePackingList, type PlannerInput } from "@/lib/planner";
import { parsePrompt } from "@/lib/parsePrompt";
import { daysBetween, addDaysISO } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface GenerateBody extends Partial<PlannerInput> {
  prompt?: string;
}

function coerceInput(body: GenerateBody): PlannerInput {
  const parsed = body.prompt ? parsePrompt(body.prompt) : { interests: [] as string[] };

  const today = new Date();
  const defaultStart = body.startDate || addDaysISO(today.toISOString().slice(0, 10), 30);
  const days = body.startDate && body.endDate ? daysBetween(body.startDate, body.endDate) : parsed.days ?? 3;
  const defaultEnd = body.endDate || addDaysISO(defaultStart, days - 1);

  return {
    destination: body.destination || parsed.destination || "Tokyo",
    startDate: defaultStart,
    endDate: defaultEnd,
    travelers: body.travelers || parsed.travelers || 1,
    budget: body.budget || parsed.budget || 2000,
    currency: body.currency || "USD",
    interests: body.interests?.length ? body.interests : parsed.interests,
    pace: body.pace || parsed.pace || "moderate",
    travelStyle: body.travelStyle || parsed.travelStyle || "balanced",
    dietary: body.dietary || [],
  };
}

function buildGeminiPrompt(input: PlannerInput): string {
  const numDays = daysBetween(input.startDate, input.endDate);
  return `You are an expert travel planner. Create a detailed ${numDays}-day itinerary.

Trip details:
- Destination: ${input.destination}
- Dates: ${input.startDate} to ${input.endDate} (${numDays} days)
- Travelers: ${input.travelers}
- Total budget: ${input.budget} ${input.currency}
- Travel style: ${input.travelStyle}
- Pace: ${input.pace} (chill=3 activities/day, moderate=4, packed=5)
- Interests: ${input.interests.join(", ") || "general sightseeing"}
- Dietary needs: ${input.dietary.join(", ") || "none"}

Return ONLY valid JSON (no markdown) with this exact shape:
{
  "title": "string",
  "destination": "string",
  "destinationCoords": { "lat": number, "lng": number },
  "currency": "${input.currency}",
  "daysList": [
    {
      "date": "YYYY-MM-DD",
      "title": "short theme for the day",
      "summary": "1 sentence",
      "weather": { "high": number, "low": number, "condition": "string", "emoji": "string" },
      "activities": [
        {
          "title": "string",
          "type": "attraction|food|cafe|hidden-gem|transport|hotel|shopping|nature|nightlife|other",
          "description": "1-2 sentences, specific and evocative",
          "startTime": "HH:MM (24h)",
          "durationMin": number,
          "cost": number (total for all ${input.travelers} travelers, in ${input.currency}),
          "location": "specific place name and neighborhood",
          "coords": { "lat": number, "lng": number }
        }
      ]
    }
  ],
  "packingList": [ { "label": "string", "category": "string" } ]
}

Rules:
- Use real, well-known places in ${input.destination} with accurate coordinates.
- Order activities geographically within each day to minimize travel time.
- Start days around 09:00; include realistic durations and travel buffers.
- Keep the total cost within the ${input.budget} ${input.currency} budget.
- Dates must run consecutively from ${input.startDate}.`;
}

function validItinerary(obj: unknown): obj is GeneratedItinerary {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  return Array.isArray(o.daysList) && o.daysList.length > 0 && typeof o.title === "string";
}

async function tryGemini(input: PlannerInput): Promise<GeneratedItinerary | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildGeminiPrompt(input) }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.9 },
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    const parsed = JSON.parse(text);
    if (!validItinerary(parsed)) return null;

    // Normalize dates to run consecutively from the requested start.
    parsed.daysList = (parsed.daysList as GeneratedDay[]).map((d, i) => ({
      ...d,
      date: addDaysISO(input.startDate, i),
    }));
    if (!parsed.packingList?.length) {
      parsed.packingList = generatePackingList(input);
    }
    parsed.source = "gemini";
    return parsed as GeneratedItinerary;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let body: GenerateBody;
  try {
    body = (await req.json()) as GenerateBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const input = coerceInput(body);

  const gemini = await tryGemini(input);
  const itinerary = gemini ?? generateItineraryOffline(input);

  return NextResponse.json({ itinerary, input });
}
