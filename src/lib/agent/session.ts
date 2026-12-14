import type { ChatMode } from "./greeting";

/** A different trigger, or a finished chat, starts a fresh conversation. A half-finished booking is never continued silently. */
export function shouldStartFresh(current: { mode: ChatMode; done: boolean }, requested: ChatMode): boolean {
  return requested !== current.mode || current.done;
}
