export type ChatMode = "normal" | "emergency";

export function greeting(mode: ChatMode): { text: string; chips: string[] } {
  if (mode === "emergency") {
    return {
      text: "I'm here to help right away. What is happening? Tell me in a sentence and I will treat it as urgent.",
      chips: ["Water is leaking", "Sewage backup", "No AC in this heat", "No heat", "I smell gas"],
    };
  }
  return {
    text: "Hi, I'm the Copperleaf booking assistant. What can we help you with today?",
    chips: ["AC not cooling", "No heat", "Leaking pipe", "Clogged drain", "Water heater"],
  };
}
