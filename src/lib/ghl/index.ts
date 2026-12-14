import { ghlMode } from "./config";
import { liveGhl } from "./client";
import { mockGhl } from "./mock";
import type { GhlApi } from "./types";

export const getGhl = (): GhlApi => (ghlMode() === "live" ? liveGhl : mockGhl);

export * from "./types";
export { checkZip, extractZip } from "./zip";
export { generateSlots } from "./slots";
