import { centralDayKey, TZ } from "@/lib/ghl/slots";
import type { Slot } from "@/lib/ghl/types";

const DAY_NAMES: [string, RegExp][] = [
  ["sunday", /\b(sunday|sun)\b/],
  ["monday", /\b(monday|mon)\b/],
  ["tuesday", /\b(tuesday|tues|tue)\b/],
  ["wednesday", /\b(wednesday|weds|wed)\b/],
  ["thursday", /\b(thursday|thurs|thur|thu)\b/],
  ["friday", /\b(friday|fri)\b/],
  ["saturday", /\b(saturday|sat)\b/],
];

function info(s: Slot) {
  const d = new Date(s.start);
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long" }).format(d).toLowerCase();
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(d));
  return { weekday, hour, key: centralDayKey(s.start) };
}

/** Business-hours reading of a bare hour: 8-11 is morning, 12 is noon, 1-7 is afternoon. */
function to24(n: number, meridiem?: string): number {
  if (meridiem) {
    const pm = meridiem.toLowerCase().startsWith("p");
    return pm ? (n % 12) + 12 : n % 12;
  }
  return n >= 1 && n <= 7 ? n + 12 : n;
}

/**
 * Maps free text ("Tuesday morning", "the first one", "2 to 4", "tomorrow afternoon") to the offered slots.
 * Returns null when the text names no slot at all, otherwise every slot that fits (possibly none).
 */
export function matchOffered(offered: Slot[], message: string, now: Date = new Date()): Slot[] | null {
  const m = message.toLowerCase().replace(/[.!]+$/, "").trim();
  if (!m || !offered.length) return null;

  const byLabel = offered.find((s) => m.includes(s.label.toLowerCase()));
  if (byLabel) return [byLabel];

  const bare = m.match(/^(?:option |number |no\. ?|#)?([1-3])$/)?.[1];
  if (bare) return offered[Number(bare) - 1] ? [offered[Number(bare) - 1]] : [];
  if (/\b(first|1st|earliest|soonest)( one| option| slot)?\b/.test(m)) return [offered[0]];
  if (/\b(second|2nd)( one| option| slot)?\b/.test(m)) return offered[1] ? [offered[1]] : [];
  if (/\b(third|3rd)( one| option| slot)?\b/.test(m)) return offered[2] ? [offered[2]] : [];
  if (/\b(last|latest)( one| option| slot)?\b/.test(m)) return [offered[offered.length - 1]];

  let result = offered;
  let recognised = false;

  const days = new Set<string>();
  for (const [name, re] of DAY_NAMES) if (re.test(m)) days.add(name);
  const keys = new Set<string>();
  if (/\btoday\b/.test(m)) keys.add(centralDayKey(now.toISOString()));
  if (/\btomorrow\b/.test(m)) keys.add(centralDayKey(new Date(now.getTime() + 86_400_000).toISOString()));
  if (days.size || keys.size) {
    recognised = true;
    result = result.filter((s) => {
      const i = info(s);
      return days.has(i.weekday) || keys.has(i.key);
    });
  }

  if (/\bmorning\b/.test(m)) {
    recognised = true;
    result = result.filter((s) => info(s).hour < 12);
  } else if (/\bevening\b/.test(m)) {
    recognised = true;
    result = result.filter((s) => info(s).hour >= 16);
  } else if (/\bafternoon\b/.test(m)) {
    recognised = true;
    result = result.filter((s) => info(s).hour >= 12);
  }

  const hourMatch =
    m.match(/\b(\d{1,2})(?::00)?\s*(am|pm|a\.m\.|p\.m\.)?\s*(?:to|-|–|until|through)\s*\d{1,2}/) ??
    m.match(/\b(\d{1,2})(?::00)?\s*(am|pm|a\.m\.|p\.m\.)/) ??
    m.match(/\b(?:at|around|the)\s+(\d{1,2})(?::00)?\b/);
  if (hourMatch) {
    const h = to24(Number(hourMatch[1]), hourMatch[2]);
    recognised = true;
    result = result.filter((s) => info(s).hour === h);
  }

  return recognised ? result : null;
}
