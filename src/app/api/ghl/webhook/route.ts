import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { handleTurn } from "@/lib/agent/handler";
import { MAX_INPUT, type LeadState } from "@/lib/agent/state";
import { getGhl } from "@/lib/ghl";
import { clientIp, rateLimit } from "@/lib/rateLimit";

// To be tested when the GHL account is live. See docs/ghl-setup.md.

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const payloadSchema = z.object({
  contactId: z.string().min(1),
  conversationId: z.string().optional(),
  body: z.string().optional(),
  message: z.string().optional(),
  direction: z.string().optional(),
  messageType: z.string().optional(),
  type: z.string().optional(),
});

type Channel = { api: "FB" | "IG"; source: "facebook" | "instagram" };

function channelOf(p: z.infer<typeof payloadSchema>): Channel | null {
  const t = `${p.messageType ?? ""} ${p.type ?? ""}`.toLowerCase();
  if (/\b(ig|instagram)\b|type_instagram/.test(t)) return { api: "IG", source: "instagram" };
  if (/\b(fb|facebook)\b|type_facebook/.test(t)) return { api: "FB", source: "facebook" };
  return null;
}

function secretOk(req: Request): boolean {
  const expected = process.env.GHL_WEBHOOK_SECRET;
  const given = req.headers.get("x-webhook-secret") ?? "";
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Best-effort memory of each DM thread. Serverless instances may reset it, in which case the agent simply starts over.
type Thread = { state?: LeadState; history: { role: "user" | "assistant"; content: string }[] };
const g = globalThis as unknown as { __dmThreads?: Map<string, Thread> };
const threads = (g.__dmThreads ??= new Map<string, Thread>());

export async function POST(req: Request) {
  if (!secretOk(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimit(`webhook:${clientIp(req.headers)}`, 60)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = payloadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const p = parsed.data;

  const channel = channelOf(p);
  const text = (p.body ?? p.message ?? "").trim().slice(0, MAX_INPUT);
  if (!channel || !text || (p.direction && p.direction.toLowerCase() !== "inbound")) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const key = p.conversationId ?? p.contactId;
  const thread = threads.get(key) ?? { history: [] };
  const result = await handleTurn({
    message: text,
    mode: "normal",
    state: thread.state,
    history: thread.history,
    source: channel.source,
  });

  // DMs have no buttons, so slots go out as a numbered list. Replying "1", "2" or "3" picks one.
  const slotText = result.slots?.length ? `\n${result.slots.map((s, i) => `${i + 1}) ${s.label}`).join("\n")}\nReply with 1, 2 or 3.` : "";
  const reply = `${result.reply}${slotText}`.trim();

  thread.state = result.state;
  thread.history = [...thread.history, { role: "user" as const, content: text }, { role: "assistant" as const, content: reply }].slice(-8);
  threads.set(key, thread);
  if (threads.size > 2000) threads.delete(threads.keys().next().value as string);

  try {
    await getGhl().sendMessage({ contactId: p.contactId, type: channel.api, message: reply });
  } catch (err) {
    console.error("[webhook] sendMessage failed", err instanceof Error ? err.message : err);
    return NextResponse.json({ ok: false, error: "send failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
