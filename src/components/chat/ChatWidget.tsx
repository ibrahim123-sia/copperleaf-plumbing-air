"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { OPEN_CHAT_EVENT, type ChatMode } from "@/components/ChatTrigger";
import { ChatIcon, CloseIcon } from "@/components/icons";
import { greeting } from "@/lib/agent/greeting";
import { shouldStartFresh } from "@/lib/agent/session";

type Slot = { start: string; end: string; label: string };
type Msg = { role: "user" | "assistant"; content: string; slots?: Slot[]; chips?: string[] };
type Saved = { sessionId: string; mode: ChatMode; msgs: Msg[]; state: unknown; done: boolean };

const KEY = "copperleaf-chat-v1";
const MAX = 500;

const newId = () => (globalThis.crypto?.randomUUID?.() ?? `s${Date.now()}${Math.random().toString(36).slice(2)}`);

function fresh(mode: ChatMode): Saved {
  const g = greeting(mode);
  return { sessionId: newId(), mode, msgs: [{ role: "assistant", content: g.text, chips: g.chips }], state: undefined, done: false };
}

function load(): Saved | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState<Saved>(() => fresh("normal"));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatRef = useRef(chat);
  useEffect(() => {
    chatRef.current = chat;
  }, [chat]);

  // Restore the conversation after hydration so it survives page changes.
  useEffect(() => {
    const saved = load();
    /* eslint-disable react-hooks/set-state-in-effect -- restoring sessionStorage must happen after hydration */
    if (saved) setChat(saved);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(chat));
    } catch {
      // storage can be blocked; the chat still works for this page
    }
  }, [chat, ready]);

  const openChat = useCallback((mode: ChatMode) => {
    const cur = chatRef.current;
    // A different trigger (or a finished chat) always starts a fresh conversation; a half-finished booking is never continued silently.
    if (shouldStartFresh(cur, mode)) setChat(fresh(mode));
    setOpen(true);
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => openChat(((e as CustomEvent).detail?.mode as ChatMode) ?? "normal");
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, [openChat]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.classList.add("max-md:overflow-hidden");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("max-md:overflow-hidden");
    };
  }, [open]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [chat.msgs, busy, open]);

  async function send(message: string, slotStart?: string) {
    const t = message.trim().slice(0, MAX);
    if (!t || busy) return;
    const cur = chatRef.current;
    const history = cur.msgs.slice(-6).map((m) => ({ role: m.role, content: m.content }));
    setChat({ ...cur, msgs: [...cur.msgs.map((m) => ({ ...m, chips: undefined })), { role: "user", content: t }] });
    setText("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: cur.sessionId, message: t, mode: cur.mode, state: cur.state, history, slotStart }),
      });
      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        state?: unknown;
        slots?: Slot[];
        chips?: string[];
        done?: boolean;
      };
      const reply = data.reply ?? data.error ?? "Sorry, something went wrong. Please try again.";
      setChat((c) => ({
        ...c,
        state: data.state ?? c.state,
        done: !!data.done,
        msgs: [...c.msgs, { role: "assistant", content: reply, slots: data.slots, chips: data.chips }],
      }));
    } catch {
      setChat((c) => ({
        ...c,
        msgs: [...c.msgs, { role: "assistant", content: "I could not reach the server. Please check your connection and try again." }],
      }));
    } finally {
      setBusy(false);
    }
  }

  const last = chat.msgs[chat.msgs.length - 1];
  const emergency = chat.mode === "emergency";

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => openChat("normal")}
          className="fixed bottom-6 right-6 z-40 hidden min-h-12 items-center gap-2 rounded-full bg-copper px-5 py-3 font-semibold text-white shadow-lg hover:bg-copper-dark md:flex"
        >
          <ChatIcon className="h-6 w-6" />
          Chat with us
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Chat with Copperleaf"
          aria-modal="false"
          className="fixed inset-0 z-50 flex flex-col bg-white md:inset-auto md:bottom-6 md:right-6 md:h-[600px] md:max-h-[calc(100vh-3rem)] md:w-[400px] md:rounded-lg md:border md:border-line md:shadow-2xl"
        >
          <div className={`on-dark flex items-center justify-between px-4 py-3 text-white md:rounded-t-lg ${emergency ? "bg-copper" : "bg-navy"}`}>
            <div>
              <p className="font-heading text-xl leading-none text-white">{emergency ? "Emergency Help" : "Copperleaf Booking"}</p>
              <p className="mt-1 text-xs text-white/85">Online 24/7. Replies are automated.</p>
            </div>
            <div className="flex items-center gap-1">
            {chat.msgs.some((m) => m.role === "user") && (
              <button
                type="button"
                onClick={() => setChat(fresh(chat.mode))}
                className="min-h-11 rounded-lg px-3 text-sm font-semibold hover:bg-white/15"
              >
                Start new chat
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/15"
            >
              <CloseIcon className="h-6 w-6" />
            </button>
            </div>
          </div>

          <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto bg-cream p-4" aria-live="polite">
            {chat.msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className="max-w-[85%]">
                  <p
                    className={`whitespace-pre-wrap rounded-lg px-3 py-2 text-[15px] leading-snug ${
                      m.role === "user" ? "bg-navy text-white" : "border border-line bg-white text-ink"
                    }`}
                  >
                    {m.content}
                  </p>
                  {m.slots && i === chat.msgs.length - 1 && (
                    <div className="mt-2 flex flex-col gap-2">
                      {m.slots.map((s) => (
                        <button
                          key={s.start}
                          type="button"
                          disabled={busy}
                          onClick={() => send(s.label, s.start)}
                          className="min-h-11 rounded-lg border-2 border-copper bg-white px-3 py-2 text-left font-semibold text-copper hover:bg-copper hover:text-white disabled:opacity-60"
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start" role="status" aria-label="Assistant is typing">
                <div className="flex gap-1 rounded-lg border border-line bg-white px-3 py-3">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="h-2 w-2 animate-bounce rounded-full bg-muted"
                      style={{ animationDelay: `${d * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {!busy && last?.role === "assistant" && last.chips && last.chips.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-line bg-cream px-4 pt-3">
              {last.chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => send(c)}
                  className="min-h-11 rounded-full border border-navy bg-white px-4 text-sm font-medium text-navy hover:bg-navy hover:text-white"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
            className="flex gap-2 border-t border-line bg-cream p-3 md:rounded-b-lg"
          >
            <label htmlFor="chat-input" className="sr-only">
              Your message
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX}
              disabled={chat.done}
              placeholder={chat.done ? "This chat is complete" : "Type your message"}
              autoComplete="off"
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-base"
            />
            <button
              type="submit"
              disabled={busy || chat.done || !text.trim()}
              className="min-h-11 shrink-0 rounded-lg bg-copper px-4 font-semibold text-white hover:bg-copper-dark disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
