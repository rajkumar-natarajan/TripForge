"use client";

import Image from "next/image";
import type { Day } from "@/lib/types";
import { staticMapUrl, directionsLink, mapsSearchLink } from "@/lib/maps";
import { ACTIVITY_META } from "@/lib/utils";
import { Navigation, ExternalLink, MapPin } from "lucide-react";

export function MapPanel({ day }: { day: Day }) {
  const points = day.activities.filter((a) => a.coords).map((a) => a.coords!);
  const mapImg = staticMapUrl(points);

  return (
    <div className="card overflow-hidden">
      <div className="relative aspect-[16/10] w-full bg-ink-800">
        {mapImg ? (
          <Image src={mapImg} alt={`Map for ${day.title}`} fill className="object-cover" unoptimized />
        ) : (
          <FallbackMap day={day} />
        )}
      </div>
      {points.length >= 2 && (
        <a href={directionsLink(points)} target="_blank" rel="noreferrer" className="btn-ghost m-3 justify-center">
          <Navigation className="h-4 w-4" /> Open route in Google Maps
        </a>
      )}
    </div>
  );
}

// A styled, always-available "map" when no Maps key is configured.
function FallbackMap({ day }: { day: Day }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="aurora absolute inset-0 opacity-60" />
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="scrollbar-thin absolute inset-0 overflow-y-auto p-4">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-ink-900/80 px-3 py-1 text-xs text-slate-300 backdrop-blur">
          <MapPin className="h-3.5 w-3.5 text-teal-300" /> Route preview
        </div>
        <ol className="space-y-2">
          {day.activities.map((a, i) => {
            const meta = ACTIVITY_META[a.type];
            return (
              <li key={a.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink-900/70 p-2.5 backdrop-blur">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal to-orange text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="flex-1 truncate text-sm text-slate-200">
                  {meta.emoji} {a.title}
                </span>
                <a
                  href={mapsSearchLink(a.location, a.coords)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-teal-300"
                  aria-label="Open in Maps"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
