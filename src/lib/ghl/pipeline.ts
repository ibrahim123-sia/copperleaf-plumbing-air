import type { StageKey } from "./types";

export type LeadEvent = "lead_created" | "appointment_booked";

/** New lead -> New Lead. Confirmed slot (emergency or not) -> Appointment Booked. Later stages are moved by the team in GHL. */
export function stageForEvent(event: LeadEvent): StageKey {
  return event === "appointment_booked" ? "appointment_booked" : "new_lead";
}
