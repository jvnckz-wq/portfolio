"use server";

import { headers } from "next/headers";
import { site } from "@/data/site";

export type SendResult = { ok: true } | { ok: false; error: string };

const LIMITS = { name: 100, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return recent.length > MAX_PER_WINDOW;
}

const field = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
};

export async function sendMessage(data: FormData): Promise<SendResult> {
  if (field(data, "company")) return { ok: true };

  const name = field(data, "name").replace(/\s+/g, " ");
  const email = field(data, "email");
  const message = field(data, "message");
  if (!name || !email || !message) return { ok: false, error: "Fill in your name, email and message." };
  if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
    return { ok: false, error: "That's a bit too long. Shorten it and try again." };
  }
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Check your email address and try again." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(ip)) {
    return { ok: false, error: "You've sent a few messages already. Try again in a few minutes." };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "Sending isn't set up yet. Use the email icon in this section instead." };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO || site.email],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}\n\n(Sent from the contact form on your portfolio. Reply to answer them.)`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("Resend error", res.status, (await res.text()).slice(0, 500));
      return { ok: false, error: "Your message couldn't be sent. Try again, or use the email icon in this section." };
    }
    return { ok: true };
  } catch (error) {
    console.error("Resend request failed", error);
    return { ok: false, error: "Your message couldn't be sent. Try again, or use the email icon in this section." };
  }
}
