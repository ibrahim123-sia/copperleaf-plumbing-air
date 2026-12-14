import { allZips, cities } from "@/content/cities";

export function checkZip(zip: string): { inArea: boolean; city?: string } {
  const z = zip.trim();
  if (!allZips.includes(z)) return { inArea: false };
  return { inArea: true, city: cities.find((c) => c.zips.includes(z))?.name };
}

/** Pulls the first 5-digit group out of free text, if any. */
export function extractZip(text: string): string | null {
  return text.match(/\b\d{5}\b/)?.[0] ?? null;
}
