import type { LlmProvider } from "./types";

export const CLOUDFLARE_DEFAULT_MODEL = "@cf/meta/llama-3.1-8b-instruct";

export const cloudflare: LlmProvider = {
  name: "cloudflare",
  configured: () => !!process.env.CLOUDFLARE_ACCOUNT_ID && !!process.env.CLOUDFLARE_API_TOKEN,
  async complete(messages, { temperature, maxTokens, signal }) {
    const model = process.env.CLOUDFLARE_MODEL || CLOUDFLARE_DEFAULT_MODEL;
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${model}`,
      {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
        body: JSON.stringify({ messages, temperature, max_tokens: maxTokens }),
      },
    );
    if (!res.ok) throw new Error(`cloudflare ${res.status}`);
    const json = (await res.json()) as { result?: { response?: unknown } };
    const raw = json.result?.response;
    // In JSON mode the model may return an already-parsed object instead of a string.
    const text = typeof raw === "string" ? raw : raw && typeof raw === "object" ? JSON.stringify(raw) : "";
    if (!text) throw new Error("cloudflare empty reply");
    return text;
  },
};
