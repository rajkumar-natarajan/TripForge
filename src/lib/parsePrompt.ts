import { INTEREST_OPTIONS } from "./utils";
import type { Pace, TravelStyle } from "./types";

export interface ParsedPrompt {
  destination?: string;
  days?: number;
  travelers?: number;
  budget?: number;
  interests: string[];
  travelStyle?: TravelStyle;
  pace?: Pace;
}

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

// Lightweight heuristic parser — good enough to prefill the smart form from a
// sentence like: "5 days in Tokyo in mid July with my wife, love food and
// anime, budget $3000".
export function parsePrompt(text: string): ParsedPrompt {
  const t = ` ${text.toLowerCase()} `;
  const result: ParsedPrompt = { interests: [] };

  // Days / nights
  const dayMatch = t.match(/(\d+)\s*(?:-|\s)?\s*(?:days?|nights?)/);
  if (dayMatch) result.days = Math.min(21, Math.max(1, parseInt(dayMatch[1], 10)));

  // Budget: $3000, 3000 usd, budget 3k
  const budgetMatch =
    t.match(/(?:budget|around|about|~|under)?\s*\$\s?([\d,]+)\s*(k)?/) ||
    t.match(/([\d,]+)\s*(k)?\s*(?:usd|dollars|budget|eur|euros?|gbp|pounds?)/);
  if (budgetMatch) {
    let amount = parseInt(budgetMatch[1].replace(/,/g, ""), 10);
    if (budgetMatch[2] === "k") amount *= 1000;
    if (amount > 0) result.budget = amount;
  }

  // Travelers
  if (/\b(my wife|my husband|my partner|couple|two of us|honeymoon)\b/.test(t)) result.travelers = 2;
  const withMatch = t.match(/(\d+)\s*(?:people|travelers|adults|of us|friends)/);
  if (withMatch) result.travelers = Math.min(12, Math.max(1, parseInt(withMatch[1], 10)));
  if (/\b(solo|alone|by myself|just me)\b/.test(t)) result.travelers = 1;
  if (/\bfamily\b/.test(t) && !result.travelers) result.travelers = 4;

  // Destination: "in <place>", "to <place>", "visit <place>"
  const destMatch = t.match(/\b(?:in|to|visit|visiting|at)\s+([a-z][a-z\s]{1,30}?)(?:\s+(?:in|for|with|during|next|this|mid|early|late|on|,|and|\.|$))/);
  if (destMatch) {
    const raw = destMatch[1].trim();
    if (!MONTHS.includes(raw) && raw.length > 1) {
      result.destination = raw
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
  }

  // Interests
  for (const opt of INTEREST_OPTIONS) {
    if (t.includes(opt)) result.interests.push(opt);
  }
  if (t.includes("foodie")) result.interests.push("food");
  result.interests = Array.from(new Set(result.interests));

  // Travel style
  if (/\b(luxury|luxe|5-star|five star|high-end|premium)\b/.test(t)) result.travelStyle = "luxury";
  else if (/\b(budget|cheap|backpack|affordable)\b/.test(t)) result.travelStyle = "budget";
  else if (/\b(adventure|hiking|trek|outdoor)\b/.test(t)) result.travelStyle = "adventure";
  else if (/\b(relax|chill|slow|unwind)\b/.test(t)) result.travelStyle = "relaxed";
  else if (/\b(culture|history|museum|art)\b/.test(t)) result.travelStyle = "cultural";

  // Pace
  if (/\b(packed|busy|see everything|maximize)\b/.test(t)) result.pace = "packed";
  else if (/\b(relax|chill|slow|leisurely)\b/.test(t)) result.pace = "chill";

  return result;
}
