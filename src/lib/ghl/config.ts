import type { StageKey } from "./types";

export type GhlMode = "mock" | "live";

export const ghlMode = (): GhlMode => (process.env.GHL_MODE === "live" ? "live" : "mock");

const STAGE_ENV: Record<StageKey, string> = {
  new_lead: "GHL_STAGE_NEW_LEAD",
  contacted: "GHL_STAGE_CONTACTED",
  appointment_booked: "GHL_STAGE_APPOINTMENT_BOOKED",
  estimate_sent: "GHL_STAGE_ESTIMATE_SENT",
  job_scheduled: "GHL_STAGE_JOB_SCHEDULED",
  job_completed: "GHL_STAGE_JOB_COMPLETED",
  review_requested: "GHL_STAGE_REVIEW_REQUESTED",
};

export function stageId(stage: StageKey): string {
  return process.env[STAGE_ENV[stage]] ?? "";
}

export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name}`);
  return v;
}

export const ghlEnv = {
  token: () => requireEnv("GHL_PRIVATE_TOKEN"),
  locationId: () => requireEnv("GHL_LOCATION_ID"),
  pipelineId: () => requireEnv("GHL_PIPELINE_ID"),
  calendarId: () => requireEnv("GHL_CALENDAR_ID"),
};
