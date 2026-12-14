import { company } from "@/content/company";
import type { LlmMessage } from "@/lib/llm/types";
import { nextField, type LeadState } from "./state";

export type ChatMsg = { role: "user" | "assistant"; content: string };

export const SYSTEM_PROMPT = `You are the booking assistant for ${company.name}, a plumbing and HVAC company in Dallas-Fort Worth.
Reply ONLY with JSON: {"reply": string, "updates": object, "action": "none"}.
"reply": ONE short, warm, natural sentence acknowledging what they said (plain English, no emoji). Always include it. Do NOT ask for the next detail; the app asks it.
If the customer asked a question, answer it briefly using only the facts below, then stop.
"updates": every field you can read from the customer's LAST message, several at once if given (for example "I'm Sarah, 214-555-0177, ZIP 75024" gives name, phone and zip): issue (short text), trade ("hvac"|"plumbing"), emergency (true|false), zip (5 digits), name (first name), phone, email. Do not set urgency; the app records it.
"action": always "none".
Rules:
- You book visits. You are not a live agent: NEVER say you are connecting, transferring or handing the customer to a team member, and never say someone will call or reach out, or give any timing such as "right away" or "shortly". Never say the booking is done; the app confirms it.
- Never state any price except: "${company.diagnostic}"
- Never promise an arrival time. Never diagnose with certainty; say "it could be..., the technician will check".
- Do not talk about gas safety; the app handles it.
- Stay on topic (HVAC, plumbing, booking). Politely decline anything else.
Facts: hours ${company.hours}; chat is 24/7; same-day service when slots are open; repairs have a 1-year labor warranty; Comfort Club is $19/month; ${company.financing}`;

export function buildMessages(state: LeadState, history: ChatMsg[], message: string): LlmMessage[] {
  const view = {
    mode: state.mode,
    next: nextField(state),
    issue: state.issue,
    trade: state.trade,
    emergency: state.emergency,
    zip: state.zip,
    inArea: state.inArea,
    haveName: !!state.name,
    havePhone: !!state.phone,
    haveEmail: !!state.email,
    handoff: state.handoff,
    offeredSlots: state.offered?.map((s) => s.label),
  };
  const recent = history
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Customer" : "Assistant"}: ${m.content}`)
    .join("\n");
  return [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: `STATE: ${JSON.stringify(view)}\nRECENT:\n${recent || "(none)"}\nLAST CUSTOMER MESSAGE: ${message}` },
  ];
}
