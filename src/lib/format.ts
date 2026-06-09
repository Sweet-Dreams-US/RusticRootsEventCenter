// Formatting + date helpers used across the site and dashboard.

export const currency = (n: number, cents = false) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(n || 0);

export const compactCurrency = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n || 0);

export const num = (n: number) => new Intl.NumberFormat("en-US").format(n || 0);

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Parse a YYYY-MM-DD string as a LOCAL date (avoids timezone shift bugs).
export function parseISO(d: string): Date {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, (m || 1) - 1, day || 1);
}

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDate(iso: string | null, opts: { long?: boolean; weekday?: boolean } = {}) {
  if (!iso) return "Flexible";
  const d = parseISO(iso);
  const mo = opts.long ? MONTHS[d.getMonth()] : MONTHS_SHORT[d.getMonth()];
  const base = `${mo} ${d.getDate()}, ${d.getFullYear()}`;
  return opts.weekday ? `${WEEKDAYS[d.getDay()]}, ${base}` : base;
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()} · ${formatTime(
    `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
  )}`;
}

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, "0")}${period}` : `${hour}${period}`;
}

export function relativeFromNow(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const diff = d.getTime() - now.getTime();
  const days = Math.round(diff / 86400000);
  const abs = Math.abs(days);
  if (abs === 0) {
    const hrs = Math.round(diff / 3600000);
    if (hrs === 0) return "now";
    return hrs > 0 ? `in ${hrs}h` : `${-hrs}h ago`;
  }
  if (days > 0) return days === 1 ? "tomorrow" : `in ${days} days`;
  return abs === 1 ? "yesterday" : `${abs} days ago`;
}

export const monthName = (i: number) => MONTHS[i];
export const monthShort = (i: number) => MONTHS_SHORT[i];
export const weekdayLabels = WEEKDAYS;

export interface CalendarCell {
  date: Date;
  iso: string;
  inMonth: boolean;
  isToday: boolean;
  isPast: boolean;
}

// Build a 6-row calendar grid (Sun-first) for a given month.
export function monthMatrix(year: number, month: number, today = new Date()): CalendarCell[] {
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay()); // back up to the Sunday
  const todayISO = toISO(today);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const iso = toISO(date);
    cells.push({
      date,
      iso,
      inMonth: date.getMonth() === month,
      isToday: iso === todayISO,
      isPast: iso < todayISO,
    });
  }
  return cells;
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}
