"use client";

import type { ReactNode } from "react";

export type ChatMode = "normal" | "emergency";
export const OPEN_CHAT_EVENT = "copperleaf:open-chat";

export function openChat(mode: ChatMode = "normal") {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { mode } }));
}

export function ChatTrigger({
  mode = "normal",
  className,
  children,
}: {
  mode?: ChatMode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" onClick={() => openChat(mode)} className={className}>
      {children}
    </button>
  );
}
