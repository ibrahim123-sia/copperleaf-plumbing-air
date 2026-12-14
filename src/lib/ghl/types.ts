import { z } from "zod";

export const tradeSchema = z.enum(["hvac", "plumbing"]);
export type Trade = z.infer<typeof tradeSchema>;

export type Slot = { start: string; end: string; label: string };

/** Normalizes US phone numbers to E.164. Returns null when invalid. */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return null;
}

export const phoneSchema = z
  .string()
  .trim()
  .refine((v) => normalizePhone(v) !== null, "Enter a valid 10-digit phone number")
  .transform((v) => normalizePhone(v) as string);

export const zipSchema = z.string().trim().regex(/^\d{5}$/, "Enter a 5-digit ZIP code");

export const leadInputSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  phone: phoneSchema,
  email: z.email("Enter a valid email").max(120),
  zip: zipSchema,
  trade: z.enum(["hvac", "plumbing", "general"]),
  issue: z.string().trim().min(1, "Tell us what is wrong").max(600),
  emergency: z.boolean().default(false),
  source: z.enum(["website-chat", "website-form", "facebook", "instagram"]),
  summary: z.string().max(4000).optional(),
});
export type LeadInput = z.infer<typeof leadInputSchema>;

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80),
  phone: phoneSchema,
  email: z.email("Enter a valid email").max(120),
  zip: zipSchema,
  message: z.string().trim().min(1, "Write a short message").max(1000),
});

export const upsertContactInput = z.object({
  name: z.string().min(1),
  email: z.string().min(1),
  phone: z.string().min(1),
  zip: z.string().min(1),
  tags: z.array(z.string()),
  source: z.string().min(1),
});
export type UpsertContactInput = z.infer<typeof upsertContactInput>;

export const createOpportunityInput = z.object({
  contactId: z.string().min(1),
  name: z.string().min(1),
  stage: z.enum([
    "new_lead",
    "contacted",
    "appointment_booked",
    "estimate_sent",
    "job_scheduled",
    "job_completed",
    "review_requested",
  ]),
});
export type CreateOpportunityInput = z.infer<typeof createOpportunityInput>;
export type StageKey = CreateOpportunityInput["stage"];

export const bookAppointmentInput = z.object({
  contactId: z.string().min(1),
  start: z.string().min(1),
  end: z.string().min(1),
  title: z.string().min(1),
  notes: z.string().default(""),
});
export type BookAppointmentInput = z.infer<typeof bookAppointmentInput>;

/** The common surface for the live client and the in-memory mock. */
export interface GhlApi {
  upsertContact(input: UpsertContactInput): Promise<{ contactId: string }>;
  createOpportunity(input: CreateOpportunityInput): Promise<{ opportunityId: string }>;
  getFreeSlots(fromMs: number, toMs: number): Promise<Slot[]>;
  bookAppointment(input: BookAppointmentInput): Promise<{ appointmentId: string }>;
  addNote(contactId: string, body: string): Promise<void>;
  moveOpportunityStage(opportunityId: string, stage: StageKey): Promise<void>;
  sendMessage(input: { contactId: string; type: "FB" | "IG" | "SMS"; message: string }): Promise<void>;
}
