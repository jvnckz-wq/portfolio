"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";

// "Ask about me" chat: a pill button at the bottom right that morphs into the chat panel and back
// (option B from .impeccable/chatbot-animation-preview.html). On phones the panel is a bottom sheet
// over a dimmed page. Answers come from src/app/api/chat/route.ts (Gemini, using src/data/).
//
// The morph uses a plain "shell" box (no content) that grows from the button's rectangle to the
// panel's; the real panel then fades in on top of it. Closing runs the same steps backwards.
// With reduced motion it is a short fade instead.

type Message = { role: "user" | "assistant"; content: string };

const GREETING = "Hi! I'm Vincent. Ask me about my projects, the tools I use, or my experience.";
const SUGGESTIONS = ["What projects have you built?", "What's your tech stack?", "How can I contact you?"];
const MAX_CHARS = 500;

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"; // same curve as the hero entrance
const MORPH_MS = 380;
const PANEL_FADE_MS = 140;
const CLOSE_FADE_MS = 110;
const CLOSE_SHRINK_MS = 320;
const PILL_RADIUS = "22px"; // half the button's 44px height

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isPhone = () => !window.matchMedia("(min-width: 40rem)").matches; // below Tailwind's sm
const panelRadius = () => (isPhone() ? "16px 16px 0 0" : "16px");
const box = (r: DOMRect, radius: string): Keyframe => ({
  left: `${r.left}px`,
  top: `${r.top}px`,
  width: `${r.width}px`,
  height: `${r.height}px`,
  borderRadius: radius,
});

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4.5 shrink-0 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </svg>
  );
}

// Shared look of the button and the morph shell (each sets its own display: the shell must stay hidden when idle).
const pill = "h-11 items-center gap-2 border border-foreground/15 bg-background pr-4.5 pl-3.5 text-sm font-medium shadow-lg shadow-black/10 dark:shadow-black/60";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false); // true while a morph runs, so clicks can't stack
  const hasOpened = useRef(false);
  const launcherRect = useRef<DOMRect | null>(null);
  const seenKeys = useRef(new Set<string>()); // log items already shown (new ones rise in)

  function openChat() {
    if (busy.current || open) return;
    busy.current = true;
    launcherRect.current = launcherRef.current?.getBoundingClientRect() ?? null;
    setOpen(true);
  }

  async function closeChat() {
    if (busy.current || !open) return;
    busy.current = true;
    const panel = panelRef.current;
    const shell = shellRef.current;
    const launcher = launcherRef.current;
    if (panel && shell && launcher && !reducedMotion()) {
      const from = panel.getBoundingClientRect();
      const to = launcher.getBoundingClientRect(); // still laid out while invisible
      shell.style.display = "flex";
      shell.querySelector("[data-label]")?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.65 }, { opacity: 1 }], {
        duration: CLOSE_FADE_MS + CLOSE_SHRINK_MS,
        fill: "forwards",
      });
      panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE_FADE_MS, easing: "ease-in", fill: "forwards" });
      scrimRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE_FADE_MS + CLOSE_SHRINK_MS, fill: "forwards" });
      await shell
        .animate([box(from, panelRadius()), box(to, PILL_RADIUS)], {
          duration: CLOSE_SHRINK_MS,
          delay: CLOSE_FADE_MS,
          easing: EASE_OUT,
          fill: "both",
        })
        .finished.catch(() => {});
    }
    setOpen(false);
  }

  // Runs after the panel is in the DOM but before it is painted, so nothing flashes.
  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!open) {
      // Closed: put the shell away and give focus back to the button.
      shell?.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      if (shell) shell.style.display = "";
      if (hasOpened.current) launcherRef.current?.focus({ preventScroll: true });
      busy.current = false;
      return;
    }
    hasOpened.current = true;
    seenKeys.current = new Set(
      Array.from(logRef.current?.children ?? [], (el) => (el as HTMLElement).dataset.k ?? ""),
    );
    const panel = panelRef.current;
    const from = launcherRect.current;
    const finish = () => {
      busy.current = false;
      inputRef.current?.focus({ preventScroll: true });
    };

    if (!panel || !shell || !from || reducedMotion()) {
      panel?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      finish();
      return;
    }

    const to = panel.getBoundingClientRect();
    shell.style.display = "flex";
    shell.querySelector("[data-label]")?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: "forwards" });
    const grow = shell.animate([box(from, PILL_RADIUS), box(to, panelRadius())], {
      duration: MORPH_MS,
      easing: EASE_OUT,
      fill: "forwards",
    });
    // The panel stays invisible while the shell grows, then fades in over it; its parts follow one by one.
    const fade = panel.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: PANEL_FADE_MS,
      delay: MORPH_MS,
      easing: "ease-out",
      fill: "backwards",
    });
    panel.querySelectorAll("[data-part]").forEach((el, i) => {
      el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], {
        duration: 260,
        delay: MORPH_MS + i * 45,
        easing: EASE_OUT,
        fill: "backwards",
      });
    });
    scrimRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MORPH_MS, easing: "ease-out" });
    Promise.all([grow.finished, fade.finished])
      .then(() => {
        shell.getAnimations({ subtree: true }).forEach((a) => a.cancel());
        shell.style.display = "";
        finish();
      })
      .catch(() => {
        busy.current = false;
      });
  }, [open]);

  // Keep the newest message in view, and let new messages, the typing dots and errors rise in.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    log.scrollTo({ top: log.scrollHeight });
    const next = new Set<string>();
    for (const el of Array.from(log.children) as HTMLElement[]) {
      const key = el.dataset.k;
      if (!key) continue;
      next.add(key);
      if (!seenKeys.current.has(key) && !reducedMotion()) {
        el.animate([{ opacity: 0, transform: "translateY(8px) scale(0.96)" }, { opacity: 1, transform: "none" }], {
          duration: 280,
          easing: EASE_OUT,
        });
      }
    }
    seenKeys.current = next;
  }, [messages, pending, error]);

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
      {/* Hidden while the chat is open: the button has become the panel. */}
      <button
        ref={launcherRef}
        type="button"
        onClick={openChat}
        aria-expanded={open}
        aria-controls="ask-about-me"
        className={`${pill} fixed inline-flex right-[calc(1.25rem+env(safe-area-inset-right,0px))] bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-20 rounded-full transition hover:-translate-y-px hover:border-foreground/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${open ? "invisible" : ""}`}
      >
        <ChatIcon />
        Ask about me
      </button>

      {open && (
        <div ref={scrimRef} aria-hidden onClick={closeChat} className="fixed inset-0 z-21 bg-black/30 sm:hidden dark:bg-black/60" />
      )}

      {/* Morph shell: positioned and sized by closeChat and the layout effect while animating. */}
      <div ref={shellRef} aria-hidden className={`${pill} fixed z-22 hidden overflow-hidden whitespace-nowrap`}>
        <span data-label className="inline-flex items-center gap-2">
          <ChatIcon />
          Ask about me
        </span>
      </div>

      {open && (
        <section
          ref={panelRef}
          id="ask-about-me"
          role="dialog"
          aria-label="Chat with Vincent (AI chatbot)"
          onKeyDown={(e) => e.key === "Escape" && closeChat()}
          className="fixed inset-x-0 bottom-0 z-23 flex h-[78vh] flex-col overflow-hidden rounded-t-2xl border border-b-0 border-foreground/15 bg-background pb-[env(safe-area-inset-bottom,0px)] shadow-xl shadow-black/10 sm:inset-x-auto sm:right-[calc(1.25rem+env(safe-area-inset-right,0px))] sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:h-[min(560px,calc(100dvh-6rem))] sm:w-92.5 sm:rounded-2xl sm:border-b sm:pb-0 dark:shadow-black/60"
        >
          <div data-part className="flex items-center gap-2.5 border-b border-foreground/15 py-3 pr-3 pl-4">
            <div aria-hidden className="grid size-8.5 shrink-0 place-items-center rounded-full bg-foreground text-[15px] font-bold text-background">
              V
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-semibold">Vincent</h2>
              <p className="flex">
                <span className="rounded border border-foreground/15 px-1.5 font-mono text-[10.5px] tracking-wider text-foreground/60 uppercase">
                  AI Chatbot
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="grid size-9 shrink-0 place-items-center rounded-full text-foreground/60 hover:bg-foreground/5 hover:text-foreground"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-4.5 fill-none stroke-current stroke-2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div ref={logRef} data-part aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 text-sm leading-relaxed">
            {[{ role: "assistant" as const, content: GREETING }, ...messages].map((m, i) => (
              <p
                key={i}
                data-k={`m${i}`}
                className={
                  m.role === "user"
                    ? "max-w-[85%] origin-bottom-right self-end rounded-[18px_18px_4px_18px] bg-foreground px-3.5 py-2 wrap-break-word whitespace-pre-wrap text-background"
                    : "max-w-[85%] origin-bottom-left self-start rounded-[18px_18px_18px_4px] border border-foreground/15 bg-foreground/5 px-3.5 py-2 wrap-break-word whitespace-pre-wrap"
                }
              >
                {m.content}
              </p>
            ))}
            {pending && (
              <p
                data-k="typing"
                role="status"
                aria-label="Typing"
                className="inline-flex origin-bottom-left gap-1 self-start rounded-[18px_18px_18px_4px] border border-foreground/15 bg-foreground/5 px-3.5 py-3"
              >
                <span className="chat-dot size-1.5 rounded-full bg-foreground/60" />
                <span className="chat-dot size-1.5 rounded-full bg-foreground/60 [animation-delay:150ms]" />
                <span className="chat-dot size-1.5 rounded-full bg-foreground/60 [animation-delay:300ms]" />
              </p>
            )}
            {error && (
              <p
                data-k="error"
                role="alert"
                className="max-w-[85%] origin-bottom-left self-start rounded-[18px_18px_18px_4px] border border-dashed border-foreground/30 px-3.5 py-2 text-foreground/70"
              >
                {error}
              </p>
            )}
          </div>

          {suggestions.length > 0 && !pending && (
            <div data-part className="flex flex-wrap gap-1.5 px-4 pb-3">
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

          <form data-part onSubmit={handleSubmit} className="flex gap-2 border-t border-foreground/15 p-3">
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
              <svg viewBox="0 0 24 24" aria-hidden className="size-4.5 fill-none stroke-current stroke-[2.2]" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </form>
          <p data-part className="px-4 pb-2.5 text-center text-[11.5px] text-foreground/60">
            AI can make mistakes. For anything important, use Contact.
          </p>
        </section>
      )}
    </>
  );
}
