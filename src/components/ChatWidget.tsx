"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

// "Ask about me" chat: a pill button at the bottom right opens a panel (a bottom sheet on phones).
// Answers come from src/app/api/chat/route.ts (Gemini, using the data in src/data/).

type Message = { role: "user" | "assistant"; content: string };

const GREETING = "Hi! I'm Vincent. Ask me about my projects, the tools I use, or my experience.";
const SUGGESTIONS = ["What projects have you built?", "What's your tech stack?", "How can I contact you?"];
const MAX_CHARS = 500;

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[18px] shrink-0 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, pending, error, open]);

  function show(next: boolean) {
    setOpen(next);
    if (next) requestAnimationFrame(() => inputRef.current?.focus());
    else launcherRef.current?.focus();
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || pending) return;
    const history: Message[] = [...messages, { role: "user", content: text }];
    setMessages(history);
    setInput("");
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (data.reply) setMessages([...history, { role: "assistant", content: data.reply }]);
      else setError(data.error ?? "The chat isn't working right now. Please use the Contact section.");
    } catch {
      setError("Couldn't reach the chat. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(input);
  }

  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.content));
  const suggestions = SUGGESTIONS.filter((s) => !asked.has(s));

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => show(!open)}
        aria-expanded={open}
        aria-controls="ask-about-me"
        className="fixed right-[calc(1.25rem+env(safe-area-inset-right,0px))] bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-20 inline-flex h-11 items-center gap-2 rounded-full border border-foreground/15 bg-background pr-[18px] pl-3.5 text-sm font-medium shadow-lg shadow-black/10 transition hover:-translate-y-px hover:border-foreground/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:shadow-black/60"
      >
        <ChatIcon />
        Ask about me
      </button>

      {open && (
        <section
          id="ask-about-me"
          role="dialog"
          aria-label="Ask about me"
          onKeyDown={(e) => e.key === "Escape" && show(false)}
          className="chat-pop fixed inset-x-0 bottom-0 z-30 flex h-[78vh] flex-col overflow-hidden rounded-t-2xl border border-b-0 border-foreground/15 bg-background pb-[env(safe-area-inset-bottom,0px)] shadow-xl shadow-black/10 sm:inset-x-auto sm:right-[calc(1.25rem+env(safe-area-inset-right,0px))] sm:bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] sm:h-[min(540px,calc(100vh-7.5rem))] sm:w-[370px] sm:rounded-2xl sm:border-b sm:pb-0 dark:shadow-black/60"
        >
          <div className="flex items-center gap-2.5 border-b border-foreground/15 py-3 pr-3 pl-4">
            <div aria-hidden className="grid size-[34px] shrink-0 place-items-center rounded-full bg-foreground text-[15px] font-bold text-background">
              V
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-semibold">Ask about me</h2>
              <p className="flex items-center gap-1.5 text-xs text-foreground/60">
                <span className="rounded border border-foreground/15 px-1 font-mono text-[10.5px] tracking-wider">AI</span>
                Answers from my portfolio
              </p>
            </div>
            <button
              type="button"
              onClick={() => show(false)}
              aria-label="Close chat"
              className="grid size-9 shrink-0 place-items-center rounded-full text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-[18px] fill-none stroke-current stroke-2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div ref={logRef} aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 text-sm leading-relaxed">
            {[{ role: "assistant" as const, content: GREETING }, ...messages].map((m, i) => (
              <p
                key={i}
                className={
                  m.role === "user"
                    ? "max-w-[85%] self-end rounded-[18px_18px_4px_18px] bg-foreground px-3.5 py-2 break-words whitespace-pre-wrap text-background"
                    : "max-w-[85%] self-start rounded-[18px_18px_18px_4px] border border-foreground/15 bg-foreground/5 px-3.5 py-2 break-words whitespace-pre-wrap"
                }
              >
                {m.content}
              </p>
            ))}
            {pending && (
              <p role="status" aria-label="Typing" className="inline-flex gap-1 self-start rounded-[18px_18px_18px_4px] border border-foreground/15 bg-foreground/5 px-3.5 py-3">
                <span className="chat-dot size-1.5 rounded-full bg-foreground/60" />
                <span className="chat-dot size-1.5 rounded-full bg-foreground/60 [animation-delay:150ms]" />
                <span className="chat-dot size-1.5 rounded-full bg-foreground/60 [animation-delay:300ms]" />
              </p>
            )}
            {error && (
              <p role="alert" className="max-w-[85%] self-start rounded-[18px_18px_18px_4px] border border-dashed border-foreground/30 px-3.5 py-2 text-foreground/70">
                {error}
              </p>
            )}
          </div>

          {suggestions.length > 0 && !pending && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-3">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-full border border-foreground/15 px-3 py-1 text-[13px] hover:border-foreground/40"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-foreground/15 p-3">
            <label htmlFor="chat-question" className="sr-only">
              Your question
            </label>
            {/* text-base (16px) keeps iPhones from zooming in when the field is tapped. */}
            <input
              ref={inputRef}
              id="chat-question"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_CHARS}
              autoComplete="off"
              placeholder="Ask a question…"
              className="h-10 min-w-0 flex-1 rounded-full border border-foreground/15 bg-transparent px-3.5 text-base placeholder:text-foreground/40 hover:border-foreground/30"
            />
            <button
              type="submit"
              disabled={!input.trim() || pending}
              aria-label="Send"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-background disabled:opacity-35"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-[18px] fill-none stroke-current stroke-[2.2]" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </form>
          <p className="px-4 pb-2.5 text-center text-[11.5px] text-foreground/60">AI can make mistakes. For anything important, use Contact.</p>
        </section>
      )}
    </>
  );
}
