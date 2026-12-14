# Copperleaf Plumbing & Air

A complete website for a Dallas–Fort Worth plumbing and HVAC company, with a built-in AI booking agent that sends leads, opportunities and appointments into GoHighLevel (GHL).

## Features

- 20+ static pages generated from typed data (`src/content/`): home, 8 service pages, 5 city pages, emergency, Comfort Club, financing, FAQ, about, contact, legal.
- Booking and contact forms with zod validation, a honeypot and a success screen.
- AI chat widget (normal and emergency mode) that handles issue, emergency check, ZIP check, contact details and slot booking, 24/7.
- Fixed gas-safety rule in code. The model never writes it.
- GoHighLevel API v2 client: contacts, opportunities, free slots, appointments, notes, stage moves, DM replies.
- Mock mode with no network calls, so the whole project runs without a GHL account.
- FB/Instagram DM webhook (prepared, to be tested on a live account).
- Whole site is `noindex`.

## Architecture

```mermaid
flowchart LR
  V[Visitor] --> W[Next.js site]
  W -->|forms: server actions| L[Lead service]
  W -->|chat widget: POST /api/chat| A[Agent: state machine + LLM]
  A --> L
  A --> R[LLM router: Gemini, Groq, Cloudflare]
  FB[FB / IG DM via GHL] -->|POST /api/ghl/webhook| A
  L --> M{GHL_MODE}
  M -->|mock| MEM[In-memory store + logs]
  M -->|live| G[GoHighLevel API v2]
```

## Tech stack

Next.js (App Router), TypeScript (strict), Tailwind CSS 4, zod, vitest. LLMs via plain `fetch`. No database.

## Run locally

```bash
npm install
cp .env.example .env.local   # mock mode works with no keys
npm run dev                  # http://localhost:3000
npm test                     # unit tests
npm run lint && npm run build
```

## Mock vs live

- `GHL_MODE=mock` (default): contacts, opportunities and appointments are kept in memory and logged. Open slots are generated (Mon–Sat, 8–6 Central, 2-hour windows).
- `GHL_MODE=live`: real GHL calls. Fill the GHL variables below. Follow `docs/ghl-setup.md`.
- With no LLM keys the chat still works using scripted questions. Add keys for natural replies.

## Environment variables

See `.env.example`. Groups: `GHL_*` (token, location, pipeline, stage IDs, calendar, webhook secret), `LLM_PROVIDER_ORDER`, and the `GEMINI_*`, `GROQ_*`, `CLOUDFLARE_*` keys and models.

## Deploy to Vercel

1. Import the repo in Vercel.
2. Add the env vars from `.env.example`.
3. Deploy. Set `NEXT_PUBLIC_SITE_URL` to the final URL if you want it in metadata.

## Docs

`docs/architecture.md`, `docs/ghl-setup.md`, `docs/decisions.md`, `docs/images.md`.
