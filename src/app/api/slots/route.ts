import { NextResponse } from "next/server";
import { getOpenSlots } from "@/lib/ghl/leads";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(`slots:${clientIp(req.headers)}`, 30)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  const slots = (await getOpenSlots(7)).slice(0, 24);
  return NextResponse.json({ slots });
}
