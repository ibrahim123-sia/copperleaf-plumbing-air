# Architecture

## Layers

- `src/content/`: all page text as typed data. Two templates (`[trade]/[slug]`, `service-areas/[city]`) render it.
- `src/lib/ghl/`: `endpoints.ts` (paths and payload builders), `client.ts` (live), `mock.ts`, `leads.ts` (lead service), `pipeline.ts`, `slots.ts`, `zip.ts`.
- `src/lib/llm/`: one interface, three adapters, `router.ts` for fallback (10 s timeout each).
- `src/lib/agent/`: `state.ts` (LeadState, next step), `extract.ts` (regex), `gas.ts` (fixed warning), `prompt.ts`, `handler.ts` (one chat turn).

## Chat request flow

1. Widget posts `{ sessionId, message, mode, state, history }` to `/api/chat`. The client keeps the compact `LeadState`, so serverless works without a database.
2. Rate limit (20/min per IP) and 500-character cap. 40-turn cap in the handler.
3. Gas check in code. If gas is mentioned, the fixed warning is always sent.
4. Regex extraction (ZIP, phone, email, trade) so details survive a model failure.
5. The model gets the system prompt, a compact state view and the last 6 messages. It returns JSON: `reply`, `updates`, `action`. Output is validated with zod, retried once, then the scripted flow takes over.
6. TypeScript runs the business logic: ZIP check, lead creation (contact + New Lead opportunity), slot lookup, booking (Appointment Booked), handoff.
7. The reply is the model's short acknowledgment plus the next scripted question or the confirmation text.

## Forms flow

`/book` and `/contact` call server actions: honeypot, rate limit, zod, ZIP check, then the same lead service. `/book` loads slots from `GET /api/slots`. The visitor always sees a confirmation; failed GHL calls are logged in full.

## DMs

GHL inbound webhook → `/api/ghl/webhook` (secret header) → same agent → `POST /conversations/messages`.
