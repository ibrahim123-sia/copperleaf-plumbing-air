"use server";

import { headers } from "next/headers";
import { bookLeadSlot, createLead } from "@/lib/ghl/leads";
import { checkZip } from "@/lib/ghl/zip";
import { contactMessageSchema, leadInputSchema } from "@/lib/ghl/types";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export type FormState = {
  status: "idle" | "error" | "success";
  errors?: Record<string, string>;
  message?: string;
  slotLabel?: string;
};

const OUTSIDE = "That ZIP code is outside our service area. We serve Dallas, Plano, Frisco, Irving and Arlington.";

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0])] ??= i.message;
  return out;
}

async function allowed(): Promise<boolean> {
  return rateLimit(`form:${clientIp(await headers())}`, 10);
}

export async function submitBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("company_website")) return { status: "success", message: "Thanks. We got your request." }; // honeypot
  if (!(await allowed())) return { status: "error", message: "Too many requests. Please try again in a minute." };

  const parsed = leadInputSchema.safeParse({
    name: fd.get("name"),
    phone: fd.get("phone"),
    email: fd.get("email"),
    zip: fd.get("zip"),
    trade: fd.get("trade"),
    issue: fd.get("issue"),
    emergency: false,
    source: "website-form",
    summary: `Booked from the website form. Preferred slot: ${fd.get("slot") || "none chosen"}.`,
  });
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error.issues) };
  if (!checkZip(parsed.data.zip).inArea) return { status: "error", errors: { zip: OUTSIDE } };

  const lead = await createLead(parsed.data);
  const slotStart = String(fd.get("slot") ?? "");
  let slotLabel: string | undefined;
  if (slotStart) {
    const booked = await bookLeadSlot({ lead: parsed.data, contactId: lead.contactId, opportunityId: lead.opportunityId, slotStart });
    slotLabel = booked.slot?.label;
  }
  // The visitor always gets a polite confirmation. Failures are logged in full by the lead service.
  return { status: "success", slotLabel };
}

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("company_website")) return { status: "success" }; // honeypot
  if (!(await allowed())) return { status: "error", message: "Too many requests. Please try again in a minute." };

  const parsed = contactMessageSchema.safeParse({
    name: fd.get("name"),
    phone: fd.get("phone"),
    email: fd.get("email"),
    zip: fd.get("zip"),
    message: fd.get("message"),
  });
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error.issues) };

  await createLead({
    ...parsed.data,
    issue: parsed.data.message,
    trade: "general",
    emergency: false,
    source: "website-form",
    summary: "Contact form message.",
  });
  return { status: "success" };
}
