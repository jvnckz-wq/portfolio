"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { sendMessage } from "@/lib/sendMessage";

// Sends the message to my email through a Server Action (src/lib/sendMessage.ts, Resend).
// When it's sent, the form shrinks into a letter that shows the visitor's words, the letter slides
// into an envelope, a "V" seal stamps it and it flies out of the card; then the card thanks them
// (option B2 from .impeccable/contact-sent-preview.html). Reduced motion skips to the thank-you.

// text-base (16px) keeps iPhones from zooming in when a field is tapped; font-normal undoes the label's weight.
const fieldClass =
  "mt-1 w-full rounded-lg border border-foreground/15 bg-transparent px-3 py-2 text-base font-normal placeholder:text-foreground/40 hover:border-foreground/30";

type Status = "idle" | "sending" | "error" | "envelope" | "thanks";
type Sent = { first: string; name: string; email: string; lines: string[] };

const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const play = (el: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) =>
  el ? el.animate(frames, options).finished.then(() => undefined, () => undefined) : Promise.resolve();

/** The first few lines of the message, as they'd fit on the little letter. */
function letterLines(text: string, maxChars = 34, maxLines = 4) {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let line = "";
  let used = 0;
  for (const word of words) {
    if (`${line} ${word}`.trim().length > maxChars) {
      lines.push(line.trim());
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line += ` ${word}`;
    }
    used++;
  }
  if (lines.length < maxLines && line.trim()) lines.push(line.trim());
  if (used < words.length && lines.length) lines[lines.length - 1] = `${lines[lines.length - 1].replace(/\s*\S*$/, "")}…`;
  return lines.slice(0, maxLines);
}

/** Plays the envelope: form → letter → envelope → seal → fly away. */
async function playEnvelope(form: HTMLFormElement, stage: SVGSVGElement) {
  const env = stage.querySelector(".env");
  const letter = stage.querySelector(".letter");
  const letterRect = stage.querySelector(".letter rect");
  const speed = stage.querySelector(".speed");
  if (!env || !letter || !letterRect || !speed) return;

  // 1. The form shrinks into the letter's spot while the envelope rises in behind it.
  const L = letterRect.getBoundingClientRect();
  const F = form.getBoundingClientRect();
  const dx = L.left + L.width / 2 - (F.left + F.width / 2);
  const dy = L.top + L.height / 2 - (F.top + F.height / 2);
  const shrink = play(
    form,
    [
      { transform: "none", opacity: 1, filter: "blur(0)" },
      { transform: `translate(${dx}px, ${dy}px) scale(${L.width / F.width}, ${L.height / F.height})`, opacity: 0, filter: "blur(1.5px)" },
    ],
    { duration: 520, easing: EASE_OUT, fill: "forwards" },
  );
  play(env, [{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 120, easing: EASE_OUT, fill: "backwards" });
  play(letter, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 330, fill: "forwards" });
  await shrink;
  form.style.visibility = "hidden";
  await wait(120);

  // 2. The letter slides all the way in (clipped at the envelope's bottom edge).
  await play(
    letter,
    [
      { transform: "translateY(0)", opacity: 1 },
      { transform: "translateY(-6px)", opacity: 1, offset: 0.2 },
      { transform: "translateY(46px)", opacity: 1 },
    ],
    { duration: 520, easing: "cubic-bezier(0.5, 0, 0.3, 1)", fill: "forwards" },
  );

  // 3. The flap closes.
  await play(stage.querySelector(".flap-open"), [{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], { duration: 130, easing: "ease-in", fill: "forwards" });
  await play(
    stage.querySelector(".flap-closed"),
    [{ transform: "scaleY(0)" }, { transform: "scaleY(1.06)", offset: 0.8 }, { transform: "scaleY(1)" }],
    { duration: 200, easing: "ease-out", fill: "forwards" },
  );

  // 4. The V seal stamps down and the envelope gives a little.
  play(env, [{ transform: "none" }, { transform: "translateY(2px) scale(0.985)", offset: 0.4 }, { transform: "none" }], { duration: 260, delay: 120, easing: "ease-out" });
  await play(
    stage.querySelector(".seal"),
    [
      { opacity: 0, transform: "scale(2.4) rotate(-20deg)" },
      { opacity: 1, transform: "scale(0.9) rotate(0deg)", offset: 0.6 },
      { opacity: 1, transform: "scale(1)" },
    ],
    { duration: 320, easing: "ease-out", fill: "forwards" },
  );
  await wait(260);

  // 5. Wind-up, speed lines, and away (the card clips it as it leaves).
  const windUp = "translate(-10px, 4px) rotate(3deg) scale(0.97)";
  await play(env, [{ transform: "none" }, { transform: windUp }], { duration: 180, easing: "ease-out", fill: "forwards" });
  speed.querySelectorAll("path").forEach((line, i) => {
    play(line, [{ strokeDashoffset: 50 }, { strokeDashoffset: 0 }], { duration: 220, delay: i * 40, easing: "ease-out", fill: "forwards" });
  });
  play(speed, [{ opacity: 0.5, transform: "none" }, { opacity: 0, transform: "translateX(120px)" }], { duration: 520, delay: 180, easing: "ease-in", fill: "forwards" });
  await play(
    env,
    [
      { transform: windUp, opacity: 1 },
      { transform: "translate(120px, -50px) rotate(-8deg) scale(0.9)", opacity: 1, offset: 0.45 },
      { transform: "translate(420px, -190px) rotate(-16deg) scale(0.6)", opacity: 0 },
    ],
    { duration: 640, easing: "cubic-bezier(0.55, 0, 0.7, 0.2)", fill: "forwards" },
  );
}

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);
  const [lockedHeight, setLockedHeight] = useState<number>();
  const rootRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const stageRef = useRef<SVGSVGElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const result = await sendMessage(data);
      if (!result.ok) {
        setError(result.error);
        setStatus("error");
        return;
      }
      const name = String(data.get("name") ?? "").trim();
      setSent({
        first: name.split(/\s+/)[0] || "there",
        name,
        email: String(data.get("email") ?? "").trim(),
        lines: letterLines(String(data.get("message") ?? "")),
      });
      // Keep the card the same height while the form turns into the thank-you message.
      setLockedHeight(rootRef.current?.offsetHeight);
      setStatus(reducedMotion() ? "thanks" : "envelope");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setStatus("error");
    }
  }

  function sendAnother() {
    setSent(null);
    setLockedHeight(undefined);
    setStatus("idle");
    requestAnimationFrame(() => nameRef.current?.focus());
  }

  useLayoutEffect(() => {
    if (status === "envelope") {
      let cancelled = false;
      if (formRef.current && stageRef.current) {
        playEnvelope(formRef.current, stageRef.current).then(() => !cancelled && setStatus("thanks"));
      } else {
        setStatus("thanks");
      }
      return () => {
        cancelled = true;
      };
    }
    if (status === "thanks") {
      const thanks = thanksRef.current;
      if (!thanks) return;
      thanks.querySelector("h3")?.focus({ preventScroll: true });
      if (reducedMotion()) return;
      Array.from(thanks.children).forEach((el, i) => {
        play(el, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 340, delay: i * 70, easing: EASE_OUT, fill: "backwards" });
      });
    }
  }, [status]);

  if (status === "thanks" && sent) {
    return (
      <div ref={rootRef} className="grid" style={{ minHeight: lockedHeight }}>
        <div ref={thanksRef} role="status" className="grid place-content-center justify-items-center gap-2.5 py-6 text-center">
          <svg viewBox="0 0 64 64" aria-hidden className="sent-ring size-16 fill-none stroke-current stroke-[2.5]" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="32" cy="32" r="28" />
            <path d="M21 33 29 41 44 25" />
          </svg>
          <h3 tabIndex={-1} className="mt-1.5 text-[22px] font-semibold tracking-tight outline-none">
            Thanks, {sent.first}!
          </h3>
          <p className="max-w-[32ch] wrap-break-word text-foreground/70">
            Your message is on its way. I&apos;ll reply to {sent.email}.
          </p>
          <span className="font-mono text-[11.5px] tracking-wider text-foreground/60">DELIVERED · JUST NOW</span>
          <button
            type="button"
            onClick={sendAnother}
            className="mt-2 cursor-pointer rounded-full border border-foreground/40 px-4.5 py-2 text-sm font-medium hover:border-foreground"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  const showSent = status === "envelope";

  return (
    <div ref={rootRef} className="relative" style={{ minHeight: lockedHeight }}>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Name
            <input ref={nameRef} name="name" type="text" required maxLength={100} autoComplete="name" placeholder="Juan Dela Cruz" className={fieldClass} />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@example.com" className={fieldClass} />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Message
          <textarea name="message" required maxLength={5000} rows={5} placeholder="Tell me a bit about your project or opportunity." className={`${fieldClass} resize-y`} />
        </label>
        {/* Honeypot against spam bots: hidden from people and screen readers, skipped by Tab. */}
        <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
          <label>
            Company
            <input name="company" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {/* Morphs: "Send message" → "Sending…" → a narrower "✓ Sent" with the check drawing in. */}
          <button
            type="submit"
            disabled={status === "sending" || showSent}
            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[min-width,opacity] duration-300 ease-out hover:opacity-80 disabled:cursor-default motion-reduce:transition-none ${
              showSent ? "min-w-28" : "min-w-40"
            } ${status === "sending" ? "opacity-70" : ""}`}
          >
            {showSent ? (
              <>
                <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12.5 10 17 19 7.5" className="draw-check" />
                </svg>
                Sent
              </>
            ) : status === "sending" ? (
              "Sending…"
            ) : (
              "Send message"
            )}
          </button>
          {status === "error" && (
            <p role="alert" className="w-full text-sm text-foreground">
              {error}
            </p>
          )}
        </div>
      </form>

      {/* The envelope, drawn over the form while it plays. */}
      {showSent && sent && (
        <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          <svg ref={stageRef} viewBox="0 0 200 140" className="w-[min(220px,60%)] overflow-visible fill-none stroke-current stroke-2" strokeLinejoin="round">
            <defs>
              <clipPath id="envelope-pocket">
                <rect x="-60" y="-80" width="320" height="218" />
              </clipPath>
            </defs>
            <g className="speed opacity-0 [stroke-dasharray:50] [stroke-dashoffset:50]" strokeLinecap="round">
              <path d="M-44 66h30" />
              <path d="M-60 86h44" />
              <path d="M-40 106h26" />
            </g>
            <g className="env">
              <rect x="1" y="40" width="198" height="99" rx="6" className="fill-background" />
              <path d="M1 40 L100 -14 L199 40 Z" className="flap-open fill-background [transform-box:fill-box] [transform-origin:50%_100%]" />
              <g clipPath="url(#envelope-pocket)">
                <g className="letter opacity-0">
                  <rect x="22" y="2" width="156" height="96" rx="3" className="fill-background" />
                  <text x="32" y="16" className="fill-current stroke-none font-mono text-[6.5px] opacity-55">
                    To: Vincent
                  </text>
                  {sent.lines.map((line, i) => (
                    <text key={i} x="32" y={32 + i * 11} className="fill-current stroke-none font-sans text-[7.6px]">
                      {line}
                    </text>
                  ))}
                  <text x="168" y="88" textAnchor="end" className="fill-current stroke-none font-sans text-[7px] opacity-60">
                    {sent.name}
                  </text>
                </g>
              </g>
              <path d="M1 40 L100 98 L199 40 L199 133 Q199 139 193 139 L7 139 Q1 139 1 133 Z" className="fill-background" />
              <path d="M1 40 L100 96 L199 40 Z" className="flap-closed fill-background [transform-box:fill-box] [transform-origin:50%_0%] [transform:scaleY(0)]" />
              <g className="seal opacity-0 [transform-box:fill-box] [transform-origin:center]">
                <circle cx="100" cy="93" r="11" className="fill-current stroke-none" />
                <path d="M95.5 88 L100 98.5 L104.5 88" className="stroke-background stroke-[2.2]" strokeLinecap="round" />
              </g>
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}
