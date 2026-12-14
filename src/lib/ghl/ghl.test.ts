import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkZip, extractZip } from "./zip";
import { centralDayKey, centralToDate, generateSlots } from "./slots";
import {
  buildAppointmentPayload,
  buildFreeSlotsQuery,
  buildOpportunityPayload,
  buildUpsertContactPayload,
  leadTags,
  opportunityName,
  parseFreeSlots,
} from "./endpoints";
import { stageForEvent } from "./pipeline";
import { normalizePhone } from "./types";
import { pickOffers } from "./leads";

describe("checkZip", () => {
  it("accepts listed ZIPs and names the city", () => {
    expect(checkZip("75024")).toEqual({ inArea: true, city: "Plano" });
    expect(checkZip(" 76013 ")).toEqual({ inArea: true, city: "Arlington" });
  });
  it("rejects others", () => {
    expect(checkZip("90210").inArea).toBe(false);
    expect(checkZip("7502").inArea).toBe(false);
  });
  it("extracts a ZIP from text", () => {
    expect(extractZip("I live in 75034, near the park")).toBe("75034");
    expect(extractZip("no zip here")).toBeNull();
  });
});

describe("normalizePhone", () => {
  it("normalizes US numbers", () => {
    expect(normalizePhone("(214) 555-0147")).toBe("+12145550147");
    expect(normalizePhone("1-214-555-0147")).toBe("+12145550147");
    expect(normalizePhone("555-0147")).toBeNull();
  });
});

describe("generateSlots", () => {
  // Monday 2025-06-02, 09:30 Central (UTC-5 in June)
  const now = centralToDate(2025, 6, 2, 9);
  const slots = generateSlots(new Date(now.getTime() + 30 * 60_000), 7);

  it("skips past times and keeps 2-hour windows", () => {
    expect(slots.length).toBeGreaterThan(10);
    for (const s of slots) {
      expect(new Date(s.start).getTime()).toBeGreaterThan(now.getTime());
      expect(new Date(s.end).getTime() - new Date(s.start).getTime()).toBe(2 * 3600_000);
    }
  });
  it("stays inside 8 AM to 6 PM Central, never Sunday", () => {
    for (const s of slots) {
      const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(new Date(s.start)));
      const endHour = hour + 2;
      expect(hour).toBeGreaterThanOrEqual(8);
      expect(endHour).toBeLessThanOrEqual(18);
      const dow = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short" }).format(new Date(s.start));
      expect(dow).not.toBe("Sun");
    }
  });
  it("is sorted soonest first", () => {
    const sorted = [...slots].sort((a, b) => a.start.localeCompare(b.start));
    expect(slots).toEqual(sorted);
  });
  it("converts Central to UTC correctly", () => {
    expect(centralToDate(2025, 6, 2, 8).toISOString()).toBe("2025-06-02T13:00:00.000Z");
    expect(centralToDate(2025, 1, 6, 8).toISOString()).toBe("2025-01-06T14:00:00.000Z");
  });
});

describe("pickOffers", () => {
  const now = centralToDate(2025, 6, 2, 7);
  const slots = generateSlots(now, 7);
  it("emergency gets the 3 soonest", () => {
    expect(pickOffers(slots, true)).toEqual(slots.slice(0, 3));
  });
  it("normal spreads across days when possible", () => {
    const offers = pickOffers(slots, false);
    expect(offers).toHaveLength(3);
    expect(new Set(offers.map((o) => centralDayKey(o.start))).size).toBe(3);
  });
});

describe("payload builders", () => {
  beforeEach(() => {
    process.env.GHL_STAGE_NEW_LEAD = "stage-new";
    process.env.GHL_STAGE_APPOINTMENT_BOOKED = "stage-appt";
  });
  afterEach(() => {
    delete process.env.GHL_STAGE_NEW_LEAD;
    delete process.env.GHL_STAGE_APPOINTMENT_BOOKED;
  });

  it("builds the contact upsert payload", () => {
    const p = buildUpsertContactPayload(
      { name: "Sam Rivera", email: "sam@example.com", phone: "+12145550101", zip: "75024", tags: ["website-chat", "hvac"], source: "website-chat" },
      "loc1",
    );
    expect(p).toMatchObject({ locationId: "loc1", firstName: "Sam", lastName: "Rivera", postalCode: "75024", tags: ["website-chat", "hvac"] });
  });
  it("builds tags", () => {
    expect(leadTags({ source: "website-chat", trade: "hvac", emergency: true })).toEqual(["website-chat", "hvac", "emergency"]);
    expect(leadTags({ source: "website-form", trade: "general", emergency: false })).toEqual(["website-form"]);
  });
  it("builds the opportunity payload with the mapped stage", () => {
    const p = buildOpportunityPayload({ contactId: "c1", name: "AC repair – 75024", stage: stageForEvent("lead_created") }, { locationId: "loc1", pipelineId: "pipe1" });
    expect(p).toMatchObject({ pipelineStageId: "stage-new", status: "open", monetaryValue: 0, contactId: "c1" });
    expect(opportunityName("my ac is blowing warm air", "hvac", "75024")).toBe("AC repair – 75024");
    expect(opportunityName("toilet keeps clogging", "plumbing", "75034")).toBe("Drain cleaning – 75034");
    expect(opportunityName("hello", "general", "75034")).toBe("Website message – 75034");
  });
  it("maps booking to Appointment Booked", () => {
    expect(stageForEvent("appointment_booked")).toBe("appointment_booked");
  });
  it("builds the appointment payload", () => {
    const p = buildAppointmentPayload(
      { contactId: "c1", start: "2025-06-02T15:00:00.000Z", end: "2025-06-02T17:00:00.000Z", title: "HVAC visit", notes: "n" },
      { locationId: "loc1", calendarId: "cal1" },
    );
    expect(p).toMatchObject({ calendarId: "cal1", locationId: "loc1", contactId: "c1", startTime: "2025-06-02T15:00:00.000Z" });
  });
  it("builds the free-slots query in Central time", () => {
    const q = buildFreeSlotsQuery(1000, 2000);
    expect(q.get("timezone")).toBe("America/Chicago");
    expect(q.get("startDate")).toBe("1000");
  });
  it("parses the free-slots response", () => {
    const slots = parseFreeSlots({
      "2025-06-03": { slots: ["2025-06-03T10:00:00-05:00", "2025-06-03T08:00:00-05:00"] },
      traceId: "abc",
    });
    expect(slots.map((s) => s.start)).toEqual(["2025-06-03T13:00:00.000Z", "2025-06-03T15:00:00.000Z"]);
  });
});

describe("service-area ZIPs", () => {
  const cases: [string, string][] = [
    ["75201", "Dallas"], ["75214", "Dallas"], ["75287", "Dallas"],
    ["75093", "Plano"], ["75024", "Plano"],
    ["75034", "Frisco"], ["75035", "Frisco"],
    ["75038", "Irving"], ["75062", "Irving"],
    ["76010", "Arlington"], ["76017", "Arlington"],
  ];
  it.each(cases)("%s is in %s", (zip, city) => {
    expect(checkZip(zip)).toEqual({ inArea: true, city });
  });
  it("rejects real out-of-area ZIPs", () => {
    expect(checkZip("76102").inArea).toBe(false); // Fort Worth
    expect(checkZip("75086").inArea).toBe(false); // Plano PO-box-only ZIP
    expect(checkZip("90210").inArea).toBe(false);
  });
  it("uses one list: every city ZIP appears once in allZips", async () => {
    const { allZips, cities } = await import("@/content/cities");
    expect(allZips.length).toBe(cities.reduce((n, c) => n + c.zips.length, 0));
    expect(new Set(allZips).size).toBe(allZips.length);
  });
});

