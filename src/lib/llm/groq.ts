import type { LlmProvider } from "./types";

export const GROQ_DEFAULT_MODEL = "llama-3.1-8b-instant";

export const groq: LlmProvider = {
  name: "groq",
  configured: () => !!process.env.GROQ_API_KEY,
  async complete(messages, { temperature, maxTokens, signal }) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || GROQ_DEFAULT_MODEL,
        messages,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) throw new Error(`groq ${res.status}`);
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = json.choices?.[0]?.message?.content;
    if (!text) throw new Error("groq empty reply");
    return text;
  },
};
