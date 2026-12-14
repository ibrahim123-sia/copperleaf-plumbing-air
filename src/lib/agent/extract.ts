import { normalizePhone } from "@/lib/ghl/types";
import { type LeadState, type NextField } from "./state";

const EMAIL_RE = /[^\s@<>,;]+@[^\s@<>,;]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;

const HVAC_RE = /\b(a\/?c|air ?condition\w*|hvac|heat(er|ing)?|furnace|thermostat|cooling|cool|vent|duct|compressor)\b/i;
const PLUMB_RE = /\b(leak\w*|pipe\w*|drain\w*|toilet|sink|faucet|water heater|plumb\w*|clog\w*|sewage|sewer|flood\w*|shower|tub|garbage disposal|no water)\b/i;
const NOT_URGENT_RE = /\b(not (an? )?(emergency|urgent)|isn'?t (an? )?(emergency|urgent)|no emergency|non[- ]?urgent|not that urgent|can wait)\b/i;
const URGENT_SAID_RE = /\b(it'?s|it is|this is|is an?) (an? )?(emergency|urgent)\b/i;
const URGENT_RE = /\b(flood\w*|burst|gushing|pouring|sewage|sewer backup|no water|water everywhere|overflowing)\b/i;

export function extractTrade(text: string): "hvac" | "plumbing" | undefined {
  if (/water heater/i.test(text)) return "plumbing";
  const h = HVAC_RE.test(text);
  const p = PLUMB_RE.test(text);
  if (h && !p) return "hvac";
  if (p && !h) return "plumbing";
  return undefined;
}

export const looksUrgent = (text: string) => URGENT_RE.test(text);

export function cleanName(text: string): string | undefined {
  const t = text
    .replace(/\b(my name is|this is|i am|i'm|it's|its|call me|name's)\b/gi, "")
    .replace(/[^A-Za-z'\- ]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (t.length === 0 || t.length > 3) return undefined;
  const first = t[0];
  if (first.length < 2) return undefined;
  return first[0].toUpperCase() + first.slice(1).toLowerCase();
}

const NAME_INTRO_RE = /\b(?:i'?m|i am|my name is|this is|name(?: is)?|name'?s|call me)\s+([A-Za-z][A-Za-z'-]{1,29})\b/i;
const NOT_NAMES = new Set(
  "not in at having calling looking trying just so a an the still really very sure fine ok okay here there sorry afraid worried home urgent an emergency having getting dealing writing wondering hoping needing".split(" "),
);
const BARE_NOT_NAMES = new Set(
  "yes no nope nah yeah yep yup ok okay sure maybe thanks thank hi hello hey help urgent hvac plumbing plumber heat heating ac air cooling leak leaking drain water gas idk unsure later today tomorrow".split(" "),
);
const cap = (w: string) => w[0].toUpperCase() + w.slice(1).toLowerCase();

/** Cheap regex extraction. It runs before the model so contact details are never lost if the model fails. */
export function regexExtract(state: LeadState, text: string, ask: NextField): LeadState {
  const next = { ...state };
  const email = text.match(EMAIL_RE)?.[0];
  if (email && ask !== null) next.email = email;

  const phoneMatch = text.replace(EMAIL_RE, " ").match(PHONE_RE)?.[0];
  const phone = phoneMatch ? normalizePhone(phoneMatch) : null;
  if (phone) next.phone = phone;

  const forZip = text.replace(EMAIL_RE, " ").replace(PHONE_RE, " ");
  const zip = forZip.match(/\b\d{5}\b/)?.[0];
  if (zip && !next.zip) next.zip = zip;

  if (!next.trade) next.trade = extractTrade(text);
  if (next.emergency === undefined && looksUrgent(text)) next.emergency = true;

  // The emergency answer is recorded wherever it comes, unless a gas smell already made it urgent.
  if (!next.gas) {
    if (NOT_URGENT_RE.test(text)) next.emergency = false;
    else if (URGENT_SAID_RE.test(text)) next.emergency = true;
  }

  if (ask === "issue" && !next.issue && text.trim().length > 3) next.issue = text.trim().slice(0, 300);

  if (ask === "emergency" && next.emergency === undefined) {
    if (/^\s*(no|nope|nah|not really|not urgent)\b/i.test(text)) next.emergency = false;
    else if (/^\s*(yes|yeah|yep|yup|urgent|it is|it's urgent)\b/i.test(text)) next.emergency = true;
  }

  // A name is kept whenever it appears: "I'm Sarah, ..." in any message, or a bare name while another question is pending.
  if (!next.name) {
    const intro = text.match(NAME_INTRO_RE)?.[1];
    if (intro && !NOT_NAMES.has(intro.toLowerCase())) next.name = cap(intro);
    else if (ask && ask !== "name" && ask !== "issue" && ask !== "slot" && !email && !phone) {
      const bare = text.trim().replace(/[.!]+$/, "");
      const words = bare.split(/\s+/);
      if (
        /^[A-Za-z][A-Za-z'-]+( [A-Za-z][A-Za-z'-]+)?$/.test(bare) &&
        !BARE_NOT_NAMES.has(words[0].toLowerCase()) &&
        !extractTrade(bare) &&
        !NOT_URGENT_RE.test(bare) &&
        !URGENT_SAID_RE.test(bare)
      )
        next.name = cap(words[0]);
    }
  }

  if (ask === "name" && !next.name && !email && !phone && !NOT_URGENT_RE.test(text) && !URGENT_SAID_RE.test(text)) {
    const name = cleanName(text);
    if (name) next.name = name;
  }
  return next;
}
