import { company } from "@/content/company";

/** Fixed text. It is sent every time gas is mentioned and is never written by the model. */
export const GAS_WARNING = `Safety first: ${company.gasWarning}`;

const GAS_PATTERNS = [
  /\bgas\b[^.!?]{0,40}\b(smell|smells|smelling|odor|odour|leak|leaking|leaks)\b/i,
  /\b(smell|smells|smelling|odor|odour|leak|leaking|leaks)\b[^.!?]{0,40}\bgas\b/i,
  /\brotten eggs?\b/i,
  /\bsulfur\b/i,
  /\bcarbon monoxide\b/i,
];

// Only clear denials are removed. Anything uncertain ("not sure if I smell gas") still triggers the warning.
const DENIALS = [
  /\bno (smell of )?gas( smell| odou?r| leak)?\b/gi,
  /\b(don'?t|do not|doesn'?t|did not|didn'?t) (smell|notice) (any )?gas\b/gi,
  /\bnot smell(ing)? (any )?gas\b/gi,
];

export function detectGas(text: string): boolean {
  let t = text;
  for (const d of DENIALS) t = t.replace(d, " ");
  return GAS_PATTERNS.some((p) => p.test(t));
}
