export type LlmMessage = { role: "system" | "user" | "assistant"; content: string };

export type LlmOptions = { temperature: number; maxTokens: number; signal: AbortSignal };

export interface LlmProvider {
  name: "gemini" | "groq" | "cloudflare";
  /** True when the env vars this provider needs are present. */
  configured(): boolean;
  /** Returns the raw text of the reply (expected to be JSON). */
  complete(messages: LlmMessage[], opts: LlmOptions): Promise<string>;
}

export const LLM_DEFAULTS = { temperature: 0.3, maxTokens: 300, timeoutMs: 10_000 } as const;
