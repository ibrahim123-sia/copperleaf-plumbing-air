import { z } from "zod";
import { ghlEnv } from "./config";
import {
  API_VERSION,
  BASE_URL,
  buildAppointmentPayload,
  buildFreeSlotsQuery,
  buildNotePayload,
  buildOpportunityPayload,
  buildSendMessagePayload,
  buildStageUpdatePayload,
  buildUpsertContactPayload,
  parseFreeSlots,
  paths,
} from "./endpoints";
import {
  bookAppointmentInput,
  createOpportunityInput,
  upsertContactInput,
  type GhlApi,
} from "./types";

const TIMEOUT_MS = 10_000;

export class GhlError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "GhlError";
  }
}

async function ghlFetch(path: string, init: { method: string; body?: unknown; query?: URLSearchParams }): Promise<unknown> {
  const url = `${BASE_URL}${path}${init.query ? `?${init.query}` : ""}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: init.method,
      headers: {
        Authorization: `Bearer ${ghlEnv.token()}`,
        Version: API_VERSION,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok) throw new GhlError(`GHL ${init.method} ${path} failed (${res.status}): ${text.slice(0, 300)}`, res.status);
    return text ? JSON.parse(text) : {};
  } catch (err) {
    if (err instanceof GhlError) throw err;
    if (err instanceof Error && err.name === "AbortError") throw new GhlError(`GHL ${init.method} ${path} timed out`);
    throw new GhlError(`GHL ${init.method} ${path} error: ${err instanceof Error ? err.message : "unknown"}`);
  } finally {
    clearTimeout(timer);
  }
}

const contactRes = z.object({ contact: z.object({ id: z.string() }) });
const oppRes = z.object({ opportunity: z.object({ id: z.string() }) });
const apptRes = z.object({ id: z.string() });

export const liveGhl: GhlApi = {
  async upsertContact(raw) {
    const input = upsertContactInput.parse(raw);
    const json = await ghlFetch(paths.upsertContact, {
      method: "POST",
      body: buildUpsertContactPayload(input, ghlEnv.locationId()),
    });
    return { contactId: contactRes.parse(json).contact.id };
  },

  async createOpportunity(raw) {
    const input = createOpportunityInput.parse(raw);
    const json = await ghlFetch(paths.createOpportunity, {
      method: "POST",
      body: buildOpportunityPayload(input, { locationId: ghlEnv.locationId(), pipelineId: ghlEnv.pipelineId() }),
    });
    return { opportunityId: oppRes.parse(json).opportunity.id };
  },

  async getFreeSlots(fromMs, toMs) {
    const json = await ghlFetch(paths.freeSlots(ghlEnv.calendarId()), {
      method: "GET",
      query: buildFreeSlotsQuery(fromMs, toMs),
    });
    return parseFreeSlots(json);
  },

  async bookAppointment(raw) {
    const input = bookAppointmentInput.parse(raw);
    const json = await ghlFetch(paths.bookAppointment, {
      method: "POST",
      body: buildAppointmentPayload(input, { locationId: ghlEnv.locationId(), calendarId: ghlEnv.calendarId() }),
    });
    return { appointmentId: apptRes.parse(json).id };
  },

  async addNote(contactId, body) {
    await ghlFetch(paths.addNote(contactId), { method: "POST", body: buildNotePayload(body) });
  },

  async moveOpportunityStage(opportunityId, stage) {
    await ghlFetch(paths.updateOpportunity(opportunityId), { method: "PUT", body: buildStageUpdatePayload(stage) });
  },

  async sendMessage(input) {
    await ghlFetch(paths.sendMessage, { method: "POST", body: buildSendMessagePayload(input) });
  },
};
