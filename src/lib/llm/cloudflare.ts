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
    const json = (await res.json()) as { result?: { response?: string } };
    const text = json.result?.response;
    if (!text) throw new Error("cloudflare empty reply");
    return text;
  },
};
