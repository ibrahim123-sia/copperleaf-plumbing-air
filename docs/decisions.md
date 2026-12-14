# Decisions

- Images: local neutral SVG illustrations in `/public/images` (no unverified remote URLs). See `images.md`.
- Header phone number and all "Call" buttons open the chat widget in emergency mode (no `tel:` link).
- The mobile menu uses a native `<details>` element, so no client JS is needed for it.
- Site-wide noindex: `robots.txt`, Next `metadata.robots` and an `X-Robots-Tag` header.
- Lead state lives on the client and is sent each turn (validated with zod), so chat works on serverless with no database. DM threads use a best-effort in-memory map.
- The model writes only a short acknowledgment; the app asks the next question. This keeps the flow correct even if the model fails.
- Actions `check_zip`, `get_slots`, `book` are done by TypeScript whenever their conditions are met; only `handoff` is read from the model.
- Default models (override with env): Gemini `gemini-2.5-flash`, Groq `openai/gpt-oss-20b` (Groq shut `llama-3.1-8b-instant` down on 2026-08-16 and names this as the replacement), Cloudflare `@cf/meta/llama-3.1-8b-instruct`. Not verified with a live key (no valid key was available on 2026-12-14). Gemini's docs say `gemini-2.5-flash` still works for existing users but recommend newer models for new projects; if Gemini returns a model error, set `GEMINI_MODEL` to a current Flash model.
- Contact form leads use trade `general` (no hvac/plumbing tag).
- Out-of-area chats close, but a corrected ZIP is accepted.
- Free-slots and booking payload shapes are unverified against live GHL; see `endpoints.ts`.
