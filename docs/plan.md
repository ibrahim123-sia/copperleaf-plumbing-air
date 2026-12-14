# Plan

## File tree
```
src/
  app/            routes (home, hvac/[slug], plumbing/[slug], service-areas/[city], forms, api/chat, api/ghl/webhook)
  components/     layout, shared sections, forms, chat/
  content/        typed data: company, services, cities, faqs, plan, promises, images
  lib/
    ghl/          config, endpoints, client (live), mock, leads, slots, pipeline
    llm/          types, gemini, groq, cloudflare, router
    agent/        state, machine, prompt, gas rule, handler
docs/             plan, progress, decisions, images, ghl-setup, architecture
```

## Phases
1 Setup · 2 Content · 3 Pages · 4 GHL layer · 5 AI agent · 6 Webhook · 7 Polish · 8 Docs

Progress is tracked in `progress.md`.
