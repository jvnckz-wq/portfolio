import { systemPrompt } from "@/lib/chatContext";

// "Ask about me" chat (ChatWidget.tsx). Calls the Gemini API with plain fetch; the key stays
// on the server. GEMINI_API_KEY lives in .env.local (local) and in Vercel's Environment Variables.
// A free-tier key with no billing can't be charged: when its daily limit runs out, Gemini
// answers 429 and the chat says to try again later.

type ChatMessage = { role: "user" | "assistant"; content: string };

// Tried in order: when one is slow (timeout), busy (503/500) or out of free quota (429), the
// next one answers. Lite is first because it answers in about a second; the full model was
// taking 40s+ under load (2026-11-30). Free-tier limits are per model, so two models also
// means more answers per day.
const MODELS = [process.env.GEMINI_MODEL || "gemini-flash-lite-latest", "gemini-flash-latest"];
const MODEL_TIMEOUT_MS = 12_000;
const MAX_BODY_CHARS = 20_000;
const MAX_MESSAGES = 12; // most recent turns sent to Gemini
const MAX_MESSAGE_CHARS = 500;

// Best effort only: each server instance keeps its own counts, and Vercel may run several.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return recent.length > MAX_PER_WINDOW;
}

function parseMessages(body: unknown): ChatMessage[] | null {
  if (typeof body !== "object" || body === null || !("messages" in body)) return null;
  const { messages } = body as { messages: unknown };
  if (!Array.isArray(messages) || messages.length === 0) return null;

  const parsed: ChatMessage[] = [];
  for (const m of messages.slice(-MAX_MESSAGES)) {
    if (typeof m !== "object" || m === null) return null;
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim();
    if (!text || text.length > MAX_MESSAGE_CHARS) return null;
    parsed.push({ role, content: text });
  }
  // Gemini expects the conversation to start and end with the visitor.
  while (parsed[0]?.role === "assistant") parsed.shift();
  if (parsed.length === 0 || parsed[parsed.length - 1].role !== "user") return null;
  return parsed;
}

function reply(body: { reply: string } | { error: string }, status = 200) {
  return Response.json(body, { status });
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return reply({ error: "The chat isn't set up yet. Please use the Contact section." }, 503);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(ip)) {
    return reply({ error: "You're sending messages quickly. Wait a minute, then try again." }, 429);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return reply({ error: "That message is too long." }, 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ error: "Something went wrong. Please try again." }, 400);
  }
  const messages = parseMessages(body);
  if (!messages) {
    return reply({ error: `Keep questions under ${MAX_MESSAGE_CHARS} characters, then try again.` }, 400);
  }

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
  });

  try {
    let res: Response | undefined;
    for (const model of MODELS) {
      try {
        res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: payload,
          signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
        });
      } catch (error) {
        console.warn(`Gemini ${model} failed (${error instanceof Error ? error.name : error}), trying the next model`);
        res = undefined;
        continue;
      }
      if (res.ok || ![429, 500, 503].includes(res.status)) break;
      console.warn(`Gemini ${model} answered ${res.status}, trying the next model`);
    }
    if (!res) return reply({ error: "The chat is busy right now. Try again in a minute." }, 503);

    if (res.status === 429) {
      return reply({ error: "The chat is resting for now (daily limit reached). Try again later, or use the Contact section." }, 429);
    }
    if (res.status === 500 || res.status === 503) {
      return reply({ error: "The chat is busy right now. Try again in a minute." }, 503);
    }
    if (!res.ok) {
      console.error("Gemini error", res.status, (await res.text()).slice(0, 500));
      return reply({ error: "The chat isn't working right now. Please use the Contact section." }, 502);
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought && p.text)
      .map((p) => p.text)
      .join("")
      .trim();
    if (!text) return reply({ error: "I couldn't answer that one. Try asking another way." }, 502);
    return reply({ reply: text });
  } catch (error) {
    console.error("Gemini request failed", error);
    return reply({ error: "The chat isn't working right now. Please use the Contact section." }, 502);
  }
}
