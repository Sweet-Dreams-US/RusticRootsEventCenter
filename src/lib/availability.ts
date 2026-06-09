import type { EventBooking, DayStatus } from "./types";
import { parseISO, toISO } from "./format";

// Holiday blackouts + a maintenance week the venue keeps closed.
const BLACKOUTS = new Set<string>([
  "2026-11-26", // Thanksgiving
  "2026-12-24",
  "2026-12-25",
  "2026-12-31",
  "2027-01-01",
]);

/**
 * Resolve a date's public availability from live event data.
 * Off-season (Jan–Feb) and blackout dates are Closed; confirmed events read
 * as Booked, tentative ones as On Hold, everything else is Available.
 */
export function dayStatus(
  iso: string,
  events: EventBooking[],
  today: Date,
): { status: DayStatus; event?: EventBooking } {
  const todayISO = toISO(today);
  if (iso < todayISO) return { status: "closed" };

  const d = parseISO(iso);
  const month = d.getMonth();
  if (month === 0 || month === 1) return { status: "closed" }; // winter off-season
  if (BLACKOUTS.has(iso)) return { status: "closed" };

  const ev = events.find((e) => e.date === iso && e.status !== "cancelled");
  if (ev) {
    if (ev.status === "tentative") return { status: "held", event: ev };
    return { status: "booked", event: ev };
  }
  return { status: "available" };
}

/** Find the next N available Saturdays (the prime wedding slots). */
export function nextOpenSaturdays(events: EventBooking[], today: Date, count = 4): string[] {
  const out: string[] = [];
  const d = new Date(today);
  let guard = 0;
  while (out.length < count && guard < 800) {
    d.setDate(d.getDate() + 1);
    guard++;
    if (d.getDay() !== 6) continue;
    const iso = toISO(d);
    if (dayStatus(iso, events, today).status === "available") out.push(iso);
  }
  return out;
}
