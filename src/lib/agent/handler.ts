import { z } from "zod";
import { company } from "@/content/company";
import { completeWithFallback } from "@/lib/llm/router";
import type { LlmMessage } from "@/lib/llm/types";
import { addLeadNote, bookLeadSlot, createLead, getOpenSlots, pickOffers } from "@/lib/ghl/leads";
import { checkZip, extractZip } from "@/lib/ghl/zip";
import { leadInputSchema, type LeadInput, type Slot } from "@/lib/ghl/types";
import { cleanName, regexExtract } from "./extract";
import { matchOffered } from "./slotMatch";
import { detectGas, GAS_WARNING } from "./gas";
import { greeting, type ChatMode } from "./greeting";
import { buildMessages, type ChatMsg } from "./prompt";
import {
  MAX_INPUT,
  MAX_TURNS,
  applyUpdates,
  computeStep,
  hasContact,
  initialState,
  leadStateSchema,
  nextField,
  type LeadState,
  type Step,
} from "./state";

export type Deps = {
  /** Returns the raw model text. Replaced in tests. */
  llm: (messages: LlmMessage[]) => Promise<string>;
  leads: {
    createLead: typeof createLead;
    bookLeadSlot: typeof bookLeadSlot;
    getOpenSlots: typeof getOpenSlots;
    addLeadNote: typeof addLeadNote;
  };
};

export const defaultDeps: Deps = {
  llm: async (messages) => (await completeWithFallback(messages)).text,
  leads: { createLead, bookLeadSlot, getOpenSlots, addLeadNote },
};

export type TurnInput = {
  state?: unknown;
  history?: ChatMsg[];
  message: string;
  mode: ChatMode;
  slotStart?: string;
  now?: Date;
  source?: LeadInput["source"];
};

export type TurnResult = {
  reply: string;
  state: LeadState;
  step: Step;
  slots?: Slot[];
  chips?: string[];
  done: boolean;
};

const llmSchema = z.object({
  reply: z.string().max(800).default(""),
  updates: z.unknown().optional(),
  action: z.enum(["none", "check_zip", "get_slots", "book", "handoff"]).default("none"),
});

function parseLlm(text: string): z.infer<typeof llmSchema> | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed = llmSchema.safeParse(JSON.parse(text.slice(start, end + 1)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Ask once, retry once with a stricter note, then give up (the scripted flow takes over). */
async function askLlm(deps: Deps, messages: LlmMessage[]) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const msgs = attempt === 0 ? messages : [...messages, { role: "user" as const, content: "Return valid JSON only." }];
      const text = await deps.llm(msgs);
      const parsed = parseLlm(text);
      if (parsed) return parsed;
      console.warn(`[agent] model output rejected (attempt ${attempt + 1}): ${text.slice(0, 160).replace(/\s+/g, " ")}`);
    } catch (err) {
      // try again, then fall back to the scripted reply
      console.warn(`[agent] model call failed (attempt ${attempt + 1}): ${err instanceof Error ? err.message : "error"}`);
    }
  }
  return null;
}

const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean));

/** True when the acknowledgment repeats, or closely resembles, a sentence the assistant already sent. */
export function isRepeatedAck(ack: string, history: ChatMsg[]): boolean {
  const a = words(ack);
  if (a.size === 0) return false;
  for (const m of history) {
    if (m.role !== "assistant") continue;
    for (const sentence of m.content.match(/[^.!?]+[.!?]*/g) ?? []) {
      const b = words(sentence);
      if (b.size === 0) continue;
      const shared = [...a].filter((w) => b.has(w)).length;
      if (shared / (a.size + b.size - shared) >= 0.6) return true;
    }
  }
  return false;
}

const ALLOWED_AMOUNTS = new Set(["89", "19"]);

/** Keeps the model's acknowledgment short, free of questions and free of any price but the two we publish. */
export function sanitizeReply(reply: string): string {
  const amounts = [...reply.matchAll(/\$\s?([\d,]+(?:\.\d+)?)/g)].map((m) => m[1]);
  if (amounts.some((a) => !ALLOWED_AMOUNTS.has(a))) return "";
  const sentences = reply.replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g) ?? [];
  return sentences
    .map((s) => s.trim())
    .filter((s) => s && !s.endsWith("?") && !FALSE_PROMISE_RE.test(s))
    .slice(0, 1)
    .join(" ")
    .slice(0, 200)
    .replace(/([^.!?])$/, "$1.");
}

// Only an explicit request for a person. "Can someone come this week?" is a booking request, not a handoff.
export const OUT_OF_AREA_SHORT = "We can't book outside our area, but you can send a different ZIP or start a new chat.";

const HANDOFF_RE = /\b(human|real person|representative|(speak|talk) (to|with) (a |an |the )?(person|human|someone|representative|agent|manager|owner))\b/i;

// The assistant books visits. It never claims a live transfer or a call-back timing.
const FALSE_PROMISE_RE =
  /\b(connect(ing)?|transfer(ring)?|hand(ing)? you (off|over)|put(ting)? you (through|in touch))\b[^.!?]*\b(team|member|human|person|agent|representative|technician|dispatcher|someone)\b|\bright away\b|\bimmediately\b|\bshortly\b|\b(will|going to) (call|reach out|contact)\b|\breach(ing)? out\b/i;

function matchSlot(offered: Slot[] | undefined, message: string, slotStart?: string): Slot | undefined {
  if (!offered?.length) return undefined;
  if (slotStart) return offered.find((s) => s.start === slotStart);
  const m = message.trim().toLowerCase();
  const byLabel = offered.find((s) => m.includes(s.label.toLowerCase()));
  if (byLabel) return byLabel;
  const n = m.match(/^(?:option |number |#)?([123])\.?$/)?.[1];
  if (n) return offered[Number(n) - 1];
  if (/\bfirst\b/.test(m)) return offered[0];
  if (/\bsecond\b/.test(m)) return offered[1];
  if (/\bthird\b/.test(m)) return offered[2];
  return undefined;
}

function ask(state: LeadState, f: ReturnType<typeof nextField>): string {
  switch (f) {
    case "issue":
      if (state.issue && !state.trade) return "Is this an HVAC problem (AC or heating) or a plumbing problem?";
      return state.mode === "emergency"
        ? "What is happening right now? Is it your AC or heating, or plumbing?"
        : "What is going on, and is it your AC or heating, or plumbing?";
    case "emergency":
      return "Is this urgent, like active leaking or flooding, a sewage backup, no water, or no AC or heat in extreme weather?";
    case "zip":
      return "What is your ZIP code?";
    case "name":
      return "What is your first name?";
    case "phone":
      return "What is the best phone number to reach you?";
    case "email":
      return "And what is your email address?";
    default:
      return "";
  }
}

const HINTS = {
  phone: "That phone number doesn't look right.",
  email: "That email address doesn't look right.",
  zip: "I need a 5-digit ZIP code.",
} as const;

function chipsFor(state: LeadState): string[] {
  const f = nextField(state);
  if (f === "issue") return state.issue && !state.trade ? ["HVAC", "Plumbing"] : greeting(state.mode).chips;
  if (f === "emergency") return ["Yes, it's urgent", "No, not urgent"];
  return [];
}

function buildSummary(state: LeadState, history: ChatMsg[], message: string): string {
  const lines = [...history, { role: "user" as const, content: message }]
    .slice(-10)
    .map((m) => `${m.role === "user" ? "Customer" : "Agent"}: ${m.content}`);
  const flags = [
    state.gas ? "GAS SMELL reported. Customer was told to leave the home and call 911 or the gas company." : "",
    state.emergency ? "Marked EMERGENCY." : "",
    state.handoff ? "Customer asked to speak with the team." : "",
  ].filter(Boolean);
  return [...flags, "Chat summary:", ...lines].join("\n").slice(0, 3900);
}

function toLead(state: LeadState, history: ChatMsg[], message: string, source: LeadInput["source"]): LeadInput | null {
  const parsed = leadInputSchema.safeParse({
    name: state.name,
    phone: state.phone,
    email: state.email,
    zip: state.zip,
    trade: state.trade ?? "general",
    issue: state.issue ?? (state.handoff ? "Customer asked to speak with the team" : "Chat inquiry"),
    emergency: !!state.emergency,
    source,
    summary: buildSummary(state, history, message),
  });
  return parsed.success ? parsed.data : null;
}

const tradeLabel = (t?: string) => (t === "hvac" ? "HVAC" : t === "plumbing" ? "plumbing" : "service");

export async function handleTurn(input: TurnInput, deps: Deps = defaultDeps): Promise<TurnResult> {
  const parsedState = leadStateSchema.safeParse(input.state);
  let state: LeadState = parsedState.success && input.state ? parsedState.data : initialState(input.mode);
  const history = (input.history ?? []).slice(-6);
  const message = input.message.trim().slice(0, MAX_INPUT);
  const source = input.source ?? "website-chat";

  if (state.turns >= MAX_TURNS) {
    return {
      reply: "We have reached the limit for this chat. Please use the booking form or the contact page and our team will help you.",
      state,
      step: state.step,
      done: true,
    };
  }

  state = { ...state, turns: state.turns + 1 };
  const before = state;
  const parts: string[] = [];

  // 1. Safety rule: runs in code, before anything else.
  const gasNow = detectGas(message);
    if (gasNow) state = { ...state, gas: true, emergency: true };

  // 2. Cheap deterministic extraction (and slot choice).
  let picked = matchSlot(state.offered, message, input.slotStart);
  let ambiguous: Slot[] | undefined;
  if (!picked && !input.slotStart && state.offered?.length && !state.booked && !gasNow) {
    const found = matchOffered(state.offered, message, input.now);
    if (found?.length === 1) picked = found[0];
    else if (found && found.length > 1 && found.length < state.offered.length) ambiguous = found;
  }
  if (picked && !state.booked) state = { ...state, chosenSlot: picked.start };
  state = regexExtract(state, message, nextField(state));
  if (HANDOFF_RE.test(message) && !picked) state = { ...state, handoff: true };

  // 3. The model reads the message and writes a short acknowledgment.
  let llmReply = "";
  if (!input.slotStart && !gasNow) {
    const out = await askLlm(deps, buildMessages(state, history, message));
    if (out) {
      state = applyUpdates(state, out.updates);
      llmReply = sanitizeReply(out.reply);
      if (isRepeatedAck(llmReply, input.history ?? [])) llmReply = "";
    }
  }
  // Fallback name capture when the model did not provide one.
  if (!state.name && nextField(before) === "name") {
    const n = cleanName(message);
    if (n && !state.email && !state.phone) state = { ...state, name: n };
  }

  // 4. Business logic in TypeScript.
  const zipInMessage = extractZip(message.replace(/\+?\d[\d\s().-]{9,}\d/g, " "));
  if (state.inArea === false && zipInMessage && zipInMessage !== state.zip) {
    state = { ...state, zip: zipInMessage, inArea: undefined };
  }
  if (state.zip && state.inArea === undefined) state = { ...state, inArea: checkZip(state.zip).inArea };

  // A gas message gets the fixed safety text and nothing else. Booking continues only after the next reply.
  if (gasNow) {
    state = { ...state, step: computeStep(state) };
    return {
      reply: `${GAS_WARNING} When you are safe, I can get a technician booked for you.`,
      state,
      step: state.step,
      chips: [],
      done: state.step === "done",
    };
  }
  if (llmReply) parts.push(llmReply);

  let slots: Slot[] | undefined;
  // Closing messages stand alone: the model's acknowledgment is dropped so the visitor gets one message.
  const closing = () => {
    parts.length = 0;
  };

  if (state.inArea === false && before.inArea === false) {
    // Already told once: keep it short. A corrected ZIP is handled above and resumes the normal flow.
    closing();
    parts.push(OUT_OF_AREA_SHORT);
  } else if (state.inArea === false) {
    closing();
    parts.push(
      `Thanks. ${state.zip} is outside our service area. We serve Dallas, Plano, Frisco, Irving and Arlington, so we cannot book this visit. If you gave me the wrong ZIP code, send the right one and I will check again.`,
    );
  } else {
    if (state.inArea && hasContact(state) && !state.leadAttempted) {
      const lead = toLead(state, history, message, source);
      state = { ...state, leadAttempted: true };
      if (lead) {
        const r = await deps.leads.createLead(lead);
        state = { ...state, contactId: r.contactId, opportunityId: r.opportunityId };
      }
    } else if (state.handoff && !before.handoff && state.contactId) {
      await deps.leads.addLeadNote(state.contactId, "Customer asked to speak with the team. Please reach out.");
    }

    const f = nextField(state);
    if (state.handoff && hasContact(state) && state.zip) {
      closing();
      parts.push(
        `Thanks, ${state.name}. Our team will reach out to you soon${state.emergency ? ". I have marked this as urgent" : ""}.`,
      );
    } else if (f === "slot") {
      const firstOffer = !state.offered?.length;
      if (firstOffer) {
        const offers = pickOffers(await deps.leads.getOpenSlots(7), !!state.emergency);
        if (offers.length === 0) {
          state = { ...state, handoff: true };
          parts.push("I do not see open times right now. Our team will reach out to schedule your visit.");
        } else {
          state = { ...state, offered: offers };
        }
      }
      if (ambiguous?.length) {
        slots = ambiguous;
        parts.push(`Which would you prefer: ${ambiguous.map((x) => x.label).join(" or ")}?`);
      } else if (state.offered?.length) {
        slots = state.offered;
        parts.push(
          firstOffer
            ? state.emergency
              ? "Here are the soonest open times. Which one works for you?"
              : "Here are the next open times. Which one works for you?"
            : "Please pick one of these times so I can book it.",
        );
      }
    } else if (f === null && state.chosenSlot && !state.booked && !state.handoff) {
      const lead = toLead(state, history, message, source);
      const result = lead
        ? await deps.leads.bookLeadSlot({
            lead,
            contactId: state.contactId,
            opportunityId: state.opportunityId,
            slotStart: state.chosenSlot,
          })
        : { ok: false as const, slot: undefined };
      const label = result.slot?.label ?? state.offered?.find((s) => s.start === state.chosenSlot)?.label ?? "your chosen time";
      state = { ...state, booked: true };
      closing();
      parts.push(
        [
          `You are all set, ${state.name}. We have you down for ${label} (Central) for ${tradeLabel(state.trade)} service at ZIP ${state.zip}.`,
          state.emergency ? "I have marked this as urgent." : "",
          `${company.diagnostic}`,
          "A technician will confirm your visit shortly.",
        ]
          .filter(Boolean)
          .join(" "),
      );
    } else if (f) {
      const prevValue = f === "phone" ? before.phone : f === "email" ? before.email : f === "zip" ? before.zip : undefined;
      const curValue = f === "phone" ? state.phone : f === "email" ? state.email : f === "zip" ? state.zip : undefined;
      const answeredEmergency = before.emergency !== state.emergency;
      if (!answeredEmergency && (f === "phone" || f === "email" || f === "zip") && prevValue === curValue && nextField(before) === f) {
        parts.length = 0;
        parts.push(HINTS[f]);
      }
      parts.push(ask(state, f));
    }
  }

  state = { ...state, step: computeStep(state) };
  return {
    reply: parts.join(" ").trim(),
    state,
    step: state.step,
    slots,
    chips: chipsFor(state),
    done: state.step === "done",
  };
}
