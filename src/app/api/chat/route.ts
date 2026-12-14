import { NextResponse } from "next/server";
import { z } from "zod";
import { handleTurn } from "@/lib/agent/handler";
import { MAX_INPUT } from "@/lib/agent/state";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const bodySchema = z.object({
  sessionId: z.string().min(8).max(64),
  message: z.string().trim().min(1).max(MAX_INPUT),
  mode: z.enum(["normal", "emergency"]).default("normal"),
  // The client keeps the compact lead state and sends it back each turn (works on serverless).
  state: z.unknown().optional(),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(1200) }))
    .max(12)
    .optional(),
  slotStart: z.string().max(40).optional(),
});

export async function POST(req: Request) {
  if (!rateLimit(`chat:${clientIp(req.headers)}`, 20)) {
    return NextResponse.json({ error: "Too many messages. Please wait a minute and try again." }, { status: 429 });
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const body = bodySchema.safeParse(json);
  if (!body.success) {
    return NextResponse.json({ error: `Please keep messages under ${MAX_INPUT} characters.` }, { status: 400 });
  }
  try {
    const result = await handleTurn(body.data);
    return NextResponse.json({
      reply: result.reply,
      step: result.step,
      slots: result.slots,
      chips: result.chips,
      done: result.done,
      state: result.state,
    });
  } catch (err) {
    console.error("[chat] turn failed", err instanceof Error ? err.message : err);
    return NextResponse.json({
      reply: "Sorry, something went wrong on our side. Please use the booking page or try again in a moment.",
      step: "issue",
      done: false,
    });
  }
}
