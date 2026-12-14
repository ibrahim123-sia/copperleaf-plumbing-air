import { generateSlots } from "./slots";
import {
  bookAppointmentInput,
  createOpportunityInput,
  upsertContactInput,
  type GhlApi,
  type StageKey,
} from "./types";

type Store = {
  contacts: Map<string, Record<string, unknown>>;
  opportunities: Map<string, { name: string; stage: StageKey; contactId: string }>;
  appointments: Map<string, Record<string, unknown>>;
  notes: { contactId: string; body: string }[];
  messages: { contactId: string; message: string }[];
  booked: Set<string>;
  seq: number;
};

const g = globalThis as unknown as { __ghlMock?: Store };
const store: Store = (g.__ghlMock ??= {
  contacts: new Map(),
  opportunities: new Map(),
  appointments: new Map(),
  notes: [],
  messages: [],
  booked: new Set(),
  seq: 1,
});

const id = (prefix: string) => `${prefix}_${store.seq++}`;
const log = (what: string, data: unknown) => console.log(`[ghl:mock] ${what}`, JSON.stringify(data));

export const getMockStore = () => store;

export const mockGhl: GhlApi = {
  async upsertContact(raw) {
    const input = upsertContactInput.parse(raw);
    const existing = [...store.contacts.entries()].find(
      ([, c]) => c.email === input.email || c.phone === input.phone,
    );
    const contactId = existing?.[0] ?? id("contact");
    store.contacts.set(contactId, { ...(existing?.[1] ?? {}), ...input });
    log("upsertContact", { contactId, ...input });
    return { contactId };
  },

  async createOpportunity(raw) {
    const input = createOpportunityInput.parse(raw);
    const opportunityId = id("opp");
    store.opportunities.set(opportunityId, { name: input.name, stage: input.stage, contactId: input.contactId });
    log("createOpportunity", { opportunityId, ...input });
    return { opportunityId };
  },

  async getFreeSlots() {
    return generateSlots(new Date()).filter((s) => !store.booked.has(s.start));
  },

  async bookAppointment(raw) {
    const input = bookAppointmentInput.parse(raw);
    const appointmentId = id("appt");
    store.appointments.set(appointmentId, input);
    store.booked.add(new Date(input.start).toISOString());
    log("bookAppointment", { appointmentId, ...input });
    return { appointmentId };
  },

  async addNote(contactId, body) {
    store.notes.push({ contactId, body });
    log("addNote", { contactId, body });
  },

  async moveOpportunityStage(opportunityId, stage) {
    const opp = store.opportunities.get(opportunityId);
    if (opp) opp.stage = stage;
    log("moveOpportunityStage", { opportunityId, stage });
  },

  async sendMessage(input) {
    store.messages.push({ contactId: input.contactId, message: input.message });
    log("sendMessage", input);
  },
};
