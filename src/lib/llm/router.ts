import { cloudflare } from "./cloudflare";
import { gemini } from "./gemini";
import { groq } from "./groq";
import { LLM_DEFAULTS, type LlmMessage, type LlmProvider } from "./types";

const ALL: Record<string, LlmProvider> = { gemini, groq, cloudflare };

export function providerOrder(raw = process.env.LLM_PROVIDER_ORDER || "groq,gemini,cloudflare"): LlmProvider[] {
  return raw
    .split(",")
    .map((s) => ALL[s.trim().toLowerCase()])
    .filter((p): p is LlmProvider => !!p);
}

/** Tries each configured provider in order. Each call gets a 10 s timeout. */
export async function completeWithFallback(
  messages: LlmMessage[],
  providers: LlmProvider[] = providerOrder(),
): Promise<{ text: string; provider: string }> {
  const errors: string[] = [];
  for (const p of providers) {
    if (!p.configured()) continue;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LLM_DEFAULTS.timeoutMs);
    try {
      const text = await p.complete(messages, {
        temperature: LLM_DEFAULTS.temperature,
        maxTokens: LLM_DEFAULTS.maxTokens,
        signal: controller.signal,
      });
      return { text, provider: p.name };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "error";
      errors.push(`${p.name}: ${msg}`);
      console.warn(`[llm] ${p.name} failed: ${msg}`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`No LLM provider answered (${errors.join("; ") || "none configured"})`);
}
