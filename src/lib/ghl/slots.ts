import type { Slot } from "./types";

export const TZ = "America/Chicago";
const WINDOW_HOURS = 2;
const FIRST_HOUR = 8;
const LAST_END_HOUR = 18;

const dtf = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function parts(d: Date) {
  const o: Record<string, number> = {};
  for (const p of dtf.formatToParts(d)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** Converts a Central wall-clock time to a UTC Date. */
export function centralToDate(y: number, m: number, d: number, h: number): Date {
  const guess = Date.UTC(y, m - 1, d, h, 0, 0);
  const p = parts(new Date(guess));
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  let result = guess - (asUtc - guess);
  // Re-check once to handle DST edges.
  const p2 = parts(new Date(result));
  const asUtc2 = Date.UTC(p2.year, p2.month - 1, p2.day, p2.hour, p2.minute, p2.second);
  result += guess - asUtc2;
  return new Date(result);
}

export function formatSlotLabel(start: Date, end: Date): string {
  const day = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", month: "short", day: "numeric" }).format(start);
  const t = (d: Date) =>
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(d).replace(":00", "");
  return `${day}, ${t(start)}–${t(end)}`;
}

export function makeSlot(start: Date): Slot {
  const end = new Date(start.getTime() + WINDOW_HOURS * 3600_000);
  return { start: start.toISOString(), end: end.toISOString(), label: formatSlotLabel(start, end) };
}

/**
 * Open slots Mon–Sat, 8 AM–6 PM Central, in 2-hour windows. Past times are skipped.
 * Some windows are marked busy with a stable pattern so the list looks real.
 */
export function generateSlots(now: Date, days = 7, minLeadMinutes = 60): Slot[] {
  const out: Slot[] = [];
  const today = parts(now);
  for (let i = 0; i < days + 1; i++) {
    const probe = new Date(Date.UTC(today.year, today.month - 1, today.day + i, 12));
    const y = probe.getUTCFullYear();
    const m = probe.getUTCMonth() + 1;
    const d = probe.getUTCDate();
    if (probe.getUTCDay() === 0) continue; // Sunday
    for (let h = FIRST_HOUR; h + WINDOW_HOURS <= LAST_END_HOUR; h += WINDOW_HOURS) {
      const start = centralToDate(y, m, d, h);
      if (start.getTime() < now.getTime() + minLeadMinutes * 60_000) continue;
      if ((d * 7 + h) % 5 === 0) continue; // pretend this window is booked
      out.push(makeSlot(start));
    }
  }
  return out;
}

export function isSlotAvailable(slots: Slot[], start: string): Slot | undefined {
  const t = new Date(start).getTime();
  return slots.find((s) => new Date(s.start).getTime() === t);
}

export function centralDayKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso));
}
