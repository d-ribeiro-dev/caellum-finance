import { z } from "zod";
import { GREETING } from "./data";
import type { FinanceReply } from "./service";
export type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  parts: { type: "text"; text: string }[];
  reply?: FinanceReply;
};
export type Thread = { id: string; title: string; updatedAt: string; messages: ChatMessage[] };
const KEY = "caellum-finance-conversations-v1";
export function createThread(): Thread {
  return {
    id: crypto.randomUUID(),
    title: "Nova conversa",
    updatedAt: new Date().toISOString(),
    messages: [
      { id: crypto.randomUUID(), role: "assistant", parts: [{ type: "text", text: GREETING }] },
    ],
  };
}
const schema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    updatedAt: z.string(),
    messages: z.array(
      z.object({
        id: z.string(),
        role: z.enum(["assistant", "user"]),
        parts: z.array(z.object({ type: z.literal("text"), text: z.string() })),
        reply: z.unknown().optional(),
      }),
    ),
  }),
);
export function loadOrCreateThreads(): { threads: Thread[]; error: string } {
  if (typeof window === "undefined") return { threads: [], error: "" };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = schema.safeParse(JSON.parse(raw));
      if (!parsed.success)
        return {
          threads: [createThread()],
          error:
            "O histórico salvo não pôde ser lido. A conversa atual continua disponível nesta sessão.",
        };
      // Financial replies are rebuilt from trusted local records rather than trusting saved derived data.
      const threads: Thread[] = parsed.data.map((t) => ({
        ...t,
        messages: t.messages.map((m) => ({ id: m.id, role: m.role, parts: m.parts })),
      }));
      if (threads.length) return { threads, error: "" };
    }
    const threads = [createThread()];
    localStorage.setItem(KEY, JSON.stringify(threads));
    return { threads, error: "" };
  } catch {
    return {
      threads: [createThread()],
      error:
        "Não foi possível acessar o histórico deste navegador. As conversas ficarão apenas nesta sessão.",
    };
  }
}
export function saveThreads(threads: Thread[]): string {
  try {
    localStorage.setItem(KEY, JSON.stringify(threads));
    return "";
  } catch {
    return "Não foi possível salvar o histórico neste navegador. A conversa continua disponível nesta sessão.";
  }
}

export function clearHistory(confirmed: boolean): string {
  if (!confirmed) return "";
  try {
    localStorage.removeItem(KEY);
    return "";
  } catch {
    return "Não foi possível apagar o histórico neste navegador. Nenhuma conversa foi removida.";
  }
}
