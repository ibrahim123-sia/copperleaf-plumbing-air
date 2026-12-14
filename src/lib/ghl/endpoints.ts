// Verify against current GHL API v2 docs before going live.
// Every endpoint path and payload shape used by the live client lives in this file.

import { company } from "@/content/company";
import { stageId } from "./config";
import { makeSlot } from "./slots";
import type { BookAppointmentInput, CreateOpportunityInput, Slot, UpsertContactInput } from "./types";

export const BASE_URL = "https://services.leadconnectorhq.com";
export const API_VERSION = "2021-07-28";

export const paths = {
  upsertContact: "/contacts/upsert",
  createOpportunity: "/opportunities/",
  updateOpportunity: (id: string) => `/opportunities/${id}`,
  freeSlots: (calendarId: string) => `/calendars/${calendarId}/free-slots`,
  bookAppointment: "/calendars/events/appointments",
  addNote: (contactId: string) => `/contacts/${contactId}/notes`,
  sendMessage: "/conversations/messages",
} as const;

export function splitName(full: string): { firstName: string; lastName: string } {
  const [first, ...rest] = full.trim().split(/\s+/);
  return { firstName: first ?? "", lastName: rest.join(" ") };
}

export function buildUpsertContactPayload(input: UpsertContactInput, locationId: string) {
  const { firstName, lastName } = splitName(input.name);
  return {
    locationId,
    firstName,
    lastName,
    name: input.name,
    email: input.email,
    phone: input.phone,
    postalCode: input.zip,
    source: input.source,
    tags: input.tags,
  };
}

export function buildOpportunityPayload(
  input: CreateOpportunityInput,
  ids: { locationId: string; pipelineId: string },
) {
  return {
    pipelineId: ids.pipelineId,
    locationId: ids.locationId,
    name: input.name,
    pipelineStageId: stageId(input.stage),
    status: "open",
    contactId: input.contactId,
    monetaryValue: 0,
  };
}

export function buildFreeSlotsQuery(fromMs: number, toMs: number) {
  return new URLSearchParams({
    startDate: String(fromMs),
    endDate: String(toMs),
    timezone: company.timezone,
  });
}

/** Free-slots response: `{ "2025-01-06": { slots: ["2025-01-06T08:00:00-06:00", ...] }, ... }` */
export function parseFreeSlots(json: unknown): Slot[] {
  if (!json || typeof json !== "object") return [];
  const out: Slot[] = [];
  for (const value of Object.values(json as Record<string, unknown>)) {
    const list = (value as { slots?: unknown })?.slots;
    if (!Array.isArray(list)) continue;
    for (const s of list) {
      const d = new Date(String(s));
      if (!Number.isNaN(d.getTime())) out.push(makeSlot(d));
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

export function buildAppointmentPayload(
  input: BookAppointmentInput,
  ids: { locationId: string; calendarId: string },
) {
  return {
    calendarId: ids.calendarId,
    locationId: ids.locationId,
    contactId: input.contactId,
    startTime: input.start,
    endTime: input.end,
    title: input.title,
    appointmentStatus: "confirmed",
    description: input.notes,
  };
}

export function buildNotePayload(body: string) {
  return { body };
}

export function buildStageUpdatePayload(stage: CreateOpportunityInput["stage"]) {
  return { pipelineStageId: stageId(stage), status: "open" };
}

export function buildSendMessagePayload(input: { contactId: string; type: "FB" | "IG" | "SMS"; message: string }) {
  return { type: input.type, contactId: input.contactId, message: input.message };
}

/** Standard tag set for a new lead. */
export function leadTags(opts: { source: string; trade: string; emergency: boolean }): string[] {
  const sourceTag = opts.source === "website-form" ? "website-form" : opts.source === "website-chat" ? "website-chat" : opts.source;
  return [sourceTag, ...(opts.trade === "general" ? [] : [opts.trade]), ...(opts.emergency ? ["emergency"] : [])];
}

const SERVICE_LABELS: [RegExp, string][] = [
  [/water heater/i, "Water heater"],
  [/drain|clog|toilet|sewage|sewer|backup/i, "Drain cleaning"],
  [/leak|burst|pipe|flood|faucet|sink/i, "Leak repair"],
  [/heat|furnace/i, "Heating repair"],
  [/(^|[^a-z])a\/?c([^a-z]|$)|air ?condition|cool|hvac|thermostat/i, "AC repair"],
];

/** Opportunity name such as "AC repair – 75024". */
export function opportunityName(issue: string, trade: string, zip: string): string {
  const fromIssue = SERVICE_LABELS.find(([re]) => re.test(issue))?.[1];
  const fallback = trade === "hvac" ? "HVAC service" : trade === "plumbing" ? "Plumbing service" : "Website message";
  return `${fromIssue ?? fallback} – ${zip}`;
}
