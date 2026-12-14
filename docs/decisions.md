# Decisions

- Images: local neutral SVG illustrations in `/public/images` (no unverified remote URLs). See `images.md`.
- Header phone number and all "Call" buttons open the chat widget in emergency mode (no `tel:` link).
- The mobile menu uses a native `<details>` element, so no client JS is needed for it.
- Site-wide noindex: `robots.txt`, Next `metadata.robots` and an `X-Robots-Tag` header.
- Lead state lives on the client and is sent each turn (validated with zod), so chat works on serverless with no database. DM threads use a best-effort in-memory map.
- The model writes only a short acknowledgment; the app asks the next question. This keeps the flow correct even if the model fails.
- Actions `check_zip`, `get_slots`, `book` are done by TypeScript whenever their conditions are met; only `handoff` is read from the model.
- Default models (override with env): Gemini `gemini-2.5-flash`, Groq `llama-3.1-8b-instant`, Cloudflare `@cf/meta/llama-3.1-8b-instruct`. Check current free-tier names before launch.
- Contact form leads use trade `general` (no hvac/plumbing tag).
- Out-of-area chats close, but a corrected ZIP is accepted.
- Free-slots and booking payload shapes are unverified against live GHL; see `endpoints.ts`.
