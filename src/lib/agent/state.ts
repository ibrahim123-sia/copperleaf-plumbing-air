import { z } from "zod";
import { phoneSchema, tradeSchema } from "@/lib/ghl/types";

export const MAX_TURNS = 40;
export const MAX_INPUT = 500;

export const slotSchema = z.object({
  start: z.string().max(40),
  end: z.string().max(40),
  label: z.string().max(60),
});

export const stepSchema = z.enum(["issue", "emergency", "zip", "contact", "slots", "confirm", "done", "closed"]);
export type Step = z.infer<typeof stepSchema>;

export const leadStateSchema = z.object({
  mode: z.enum(["normal", "emergency"]).default("normal"),
  step: stepSchema.default("issue"),
  issue: z.string().max(300).optional(),
  trade: tradeSchema.optional(),
  emergency: z.boolean().optional(),
  gas: z.boolean().optional(),
  zip: z.string().regex(/^\d{5}$/).optional(),
  inArea: z.boolean().optional(),
  name: z.string().max(60).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().max(120).optional(),
  handoff: z.boolean().optional(),
  offered: z.array(slotSchema).max(3).optional(),
  chosenSlot: z.string().max(40).optional(),
  contactId: z.string().max(80).optional(),
  opportunityId: z.string().max(80).optional(),
  leadAttempted: z.boolean().optional(),
  booked: z.boolean().optional(),
  turns: z.number().int().min(0).max(200).default(0),
});
export type LeadState = z.infer<typeof leadStateSchema>;

export const initialState = (mode: "normal" | "emergency" = "normal"): LeadState => ({
  mode,
  step: "issue",
  emergency: mode === "emergency" ? true : undefined,
  turns: 0,
});

export type NextField = "issue" | "emergency" | "zip" | "name" | "phone" | "email" | "slot" | null;

export const hasContact = (s: LeadState) => !!(s.name && s.phone && s.email);

/** The next thing the agent still needs. Pure, so it is easy to test. */
export function nextField(s: LeadState): NextField {
  if (s.inArea === false || s.booked) return null;
  if (!s.handoff && (!s.issue || !s.trade)) return "issue";
  if (!s.handoff && s.emergency === undefined) return "emergency";
  if (!s.zip) return "zip";
  if (!s.name) return "name";
  if (!s.phone) return "phone";
  if (!s.email) return "email";
  if (!s.handoff && !s.chosenSlot) return "slot";
  return null;
}

export function computeStep(s: LeadState): Step {
  if (s.inArea === false) return "closed";
  if (s.booked) return "done";
  if (s.handoff && hasContact(s) && s.zip) return "done";
  const f = nextField(s);
  switch (f) {
    case "issue":
      return "issue";
    case "emergency":
      return "emergency";
    case "zip":
      return "zip";
    case "name":
    case "phone":
    case "email":
      return "contact";
    case "slot":
      return "slots";
    default:
      return "confirm";
  }
}

const updatesShape = {
  issue: z.string().trim().min(1).max(300),
  trade: tradeSchema,
  emergency: z.boolean(),
  zip: z.string().trim().regex(/^\d{5}$/),
  name: z.string().trim().min(1).max(60),
  phone: phoneSchema,
  email: z.email().max(120),
  handoff: z.boolean(),
} as const;

/** Applies LLM-suggested updates one field at a time. Invalid values are dropped. */
export function applyUpdates(state: LeadState, raw: unknown): LeadState {
  if (!raw || typeof raw !== "object") return state;
  const next = { ...state };
  for (const [key, schema] of Object.entries(updatesShape)) {
    const value = (raw as Record<string, unknown>)[key];
    if (value === undefined || value === null) continue;
    const parsed = schema.safeParse(value);
    if (!parsed.success) continue;
    // Never let the model clear a safety flag or overwrite a confirmed zip/contact.
    if (key === "emergency" && (state.gas || state.mode === "emergency") && parsed.data === false) continue;
    if (key === "handoff" && parsed.data === false) continue;
    (next as Record<string, unknown>)[key] = parsed.data;
  }
  return next;
}
