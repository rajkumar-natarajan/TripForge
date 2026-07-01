import type { Activity, Day, Trip } from "./types";
import { minutesToTime } from "./utils";

// Client-side calendar export — no Google Calendar API or auth required.
// Produces a standards-compliant .ics file plus per-activity Google Calendar
// "render" links that open a pre-filled event in the browser.

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

// Build a floating local datetime stamp: YYYYMMDDTHHMMSS
function stamp(dateISO: string, time: string): string {
  const [h, m] = time.split(":").map(Number);
  const d = dateISO.replace(/-/g, "");
  return `${d}T${pad(h)}${pad(m)}00`;
}

function endStamp(dateISO: string, time: string, durationMin: number): string {
  return stamp(dateISO, minutesToTime(time, durationMin));
}

function escapeICS(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function fold(line: string): string {
  // RFC 5545 recommends folding lines longer than 75 octets.
  if (line.length <= 74) return line;
  const chunks: string[] = [];
  let s = line;
  chunks.push(s.slice(0, 74));
  s = s.slice(74);
  while (s.length > 73) {
    chunks.push(" " + s.slice(0, 73));
    s = s.slice(73);
  }
  if (s) chunks.push(" " + s);
  return chunks.join("\r\n");
}

export function tripToICS(trip: Trip): string {
  const now = new Date();
  const dtstamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(
    now.getUTCHours()
  )}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TripForge//Itinerary//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeICS(trip.title)}`,
  ];

  for (const day of trip.days) {
    for (const act of day.activities) {
      lines.push(
        "BEGIN:VEVENT",
        `UID:${act.id}@tripforge`,
        `DTSTAMP:${dtstamp}`,
        `DTSTART:${stamp(day.date, act.startTime)}`,
        `DTEND:${endStamp(day.date, act.startTime, act.durationMin)}`,
        `SUMMARY:${escapeICS(act.title)}`,
        `DESCRIPTION:${escapeICS(act.description + (act.notes ? `\n\nNotes: ${act.notes}` : ""))}`,
        `LOCATION:${escapeICS(act.location)}`,
        "BEGIN:VALARM",
        "TRIGGER:-PT30M",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeICS(act.title)}`,
        "END:VALARM",
        "END:VEVENT"
      );
    }
  }

  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n");
}

export function downloadICS(trip: Trip): void {
  const blob = new Blob([tripToICS(trip)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${trip.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function googleCalendarLink(day: Day, act: Activity): string {
  const start = stamp(day.date, act.startTime);
  const end = endStamp(day.date, act.startTime, act.durationMin);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: act.title,
    dates: `${start}/${end}`,
    details: act.description,
    location: act.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
