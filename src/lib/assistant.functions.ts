import { createServerFn } from "@tanstack/react-start";

export type ChatRole = "user" | "assistant";

export type ChatTurn = {
  role: ChatRole;
  content: string;
};

export type AskError = "unavailable" | "busy" | "failed" | "empty";

export type AskResult = { ok: true; reply: string } | { ok: false; error: AskError };

const MAX_TURNS = 8;
const MAX_CHARS = 1500;

function parseTurns(input: unknown): ChatTurn[] {
  if (!input || typeof input !== "object") return [];
  const raw = (input as { messages?: unknown }).messages;
  if (!Array.isArray(raw)) return [];

  const turns: ChatTurn[] = [];
  for (const item of raw.slice(-MAX_TURNS)) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (role !== "user" && role !== "assistant") continue;
    if (typeof content !== "string") continue;
    const text = content.trim().slice(0, MAX_CHARS);
    if (!text) continue;
    turns.push({ role, content: text });
  }
  return turns;
}

export const askAssistant = createServerFn({ method: "POST" })
  .validator((input: unknown): { messages: ChatTurn[] } => {
    const messages = parseTurns(input);
    const last = messages[messages.length - 1];
    if (!last || last.role !== "user") {
      throw new Error("empty");
    }
    return { messages };
  })
  .handler(async ({ data }): Promise<AskResult> => {
    const { answerFromKnowledge } = await import("./assistant.server");
    return answerFromKnowledge(data.messages);
  });
