import { company } from "@/content/company";
import { getGhl } from "./index";
import { leadTags, opportunityName } from "./endpoints";
import { stageForEvent } from "./pipeline";
import { centralDayKey, isSlotAvailable } from "./slots";
import type { LeadInput, Slot } from "./types";

const DAY = 86_400_000;

export async function getOpenSlots(days = 7): Promise<Slot[]> {
  const now = Date.now();
  try {
    return await getGhl().getFreeSlots(now, now + days * DAY);
  } catch (err) {
    console.error("[leads] getFreeSlots failed", err instanceof Error ? err.message : err);
    return [];
  }
}

/** Soonest first for emergencies. Otherwise the soonest slot, then the next ones on different days when possible. */
export function pickOffers(slots: Slot[], emergency: boolean, count = 3): Slot[] {
  if (emergency || slots.length <= count) return slots.slice(0, count);
  const picked: Slot[] = [slots[0]];
  const days = new Set([centralDayKey(slots[0].start)]);
  for (const s of slots.slice(1)) {
    if (picked.length === count) break;
    const key = centralDayKey(s.start);
    if (!days.has(key)) {
      picked.push(s);
      days.add(key);
    }
  }
  for (const s of slots) {
    if (picked.length === count) break;
    if (!picked.includes(s)) picked.push(s);
  }
  return picked.sort((x, y) => x.start.localeCompare(y.start));
}

export type LeadResult = { ok: boolean; contactId?: string; opportunityId?: string };

/** Creates the contact and a New Lead opportunity. Never throws: failures are logged in full. */
export async function createLead(input: LeadInput): Promise<LeadResult> {
  const ghl = getGhl();
  try {
    const { contactId } = await ghl.upsertContact({
      name: input.name,
      email: input.email,
      phone: input.phone,
      zip: input.zip,
      source: input.source,
      tags: leadTags({ source: input.source, trade: input.trade, emergency: input.emergency }),
    });
    const { opportunityId } = await ghl.createOpportunity({
      contactId,
      name: opportunityName(input.issue, input.trade, input.zip),
      stage: stageForEvent("lead_created"),
    });
    const alert = input.emergency ? "EMERGENCY. " : "";
    await ghl
      .addNote(contactId, `${alert}Issue: ${input.issue}\nTrade: ${input.trade}\nZIP: ${input.zip}\n${input.summary ?? ""}`.trim())
      .catch((e) => console.error("[leads] addNote failed", e instanceof Error ? e.message : e));
    return { ok: true, contactId, opportunityId };
  } catch (err) {
    console.error("[leads] createLead failed. Lead saved in log:", JSON.stringify(input), err instanceof Error ? err.message : err);
    return { ok: false };
  }
}

export type BookResult = { ok: boolean; slot?: Slot };

/** Books the chosen slot, moves the opportunity to Appointment Booked and adds a note. Never throws. */
export async function bookLeadSlot(args: {
  lead: LeadInput;
  contactId?: string;
  opportunityId?: string;
  slotStart: string;
}): Promise<BookResult> {
  const { lead, contactId, opportunityId, slotStart } = args;
  const ghl = getGhl();
  try {
    const slot = isSlotAvailable(await getOpenSlots(14), slotStart);
    if (!slot || !contactId) {
      console.error("[leads] slot unavailable or contact missing. Lead saved in log:", JSON.stringify({ lead, slotStart }));
      return { ok: false };
    }
    const title = `${lead.trade === "hvac" ? "HVAC" : lead.trade === "plumbing" ? "Plumbing" : "Service"} visit${lead.emergency ? " (EMERGENCY)" : ""} – ${lead.name}`;
    await ghl.bookAppointment({
      contactId,
      start: slot.start,
      end: slot.end,
      title,
      notes: `${lead.issue}\nZIP ${lead.zip}\n${company.diagnostic}`,
    });
    if (opportunityId) await ghl.moveOpportunityStage(opportunityId, stageForEvent("appointment_booked"));
    await ghl
      .addNote(contactId, `${lead.emergency ? "EMERGENCY. " : ""}Appointment booked: ${slot.label}\n${lead.summary ?? ""}`.trim())
      .catch((e) => console.error("[leads] addNote failed", e instanceof Error ? e.message : e));
    return { ok: true, slot };
  } catch (err) {
    console.error("[leads] bookLeadSlot failed. Lead saved in log:", JSON.stringify({ lead, slotStart }), err instanceof Error ? err.message : err);
    return { ok: false };
  }
}

export async function addLeadNote(contactId: string, body: string): Promise<void> {
  try {
    await getGhl().addNote(contactId, body);
  } catch (err) {
    console.error("[leads] addNote failed", err instanceof Error ? err.message : err);
  }
}
