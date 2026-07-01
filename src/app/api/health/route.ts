import { NextResponse } from "next/server";

export const runtime = "nodejs";

export function GET() {
  return NextResponse.json({
    ok: true,
    app: "TripForge",
    geminiEnabled: Boolean(process.env.GEMINI_API_KEY),
    mapsEnabled: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
  });
}
