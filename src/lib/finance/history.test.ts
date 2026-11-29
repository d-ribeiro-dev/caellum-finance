import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearHistory, createThread, loadOrCreateThreads, saveThreads } from "./history";
beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
describe("browser conversation history", () => {
  it("restores two separate conversations and their messages", () => {
    const first = createThread();
    const second = createThread();
    first.messages.push({
      id: "first",
      role: "user",
      parts: [{ type: "text", text: "Consultar meus saldos" }],
    });
    second.messages.push({
      id: "second",
      role: "user",
      parts: [{ type: "text", text: "Mostrar minhas contas" }],
    });
    expect(saveThreads([first, second])).toBe("");
    const restored = loadOrCreateThreads().threads;
    expect(restored.map((t) => t.id)).toEqual([first.id, second.id]);
    expect(restored[0]?.messages[1]?.parts[0]?.text).toBe("Consultar meus saldos");
    expect(restored[1]?.messages[1]?.parts[0]?.text).toBe("Mostrar minhas contas");
  });
  it("does not delete conversations without confirmation", () => {
    const thread = createThread();
    saveThreads([thread]);
    clearHistory(false);
    expect(loadOrCreateThreads().threads.map((t) => t.id)).toEqual([thread.id]);
  });
  it("deletes all saved conversations only after confirmation and preserves other browser data", () => {
    const first = createThread();
    const second = createThread();
    saveThreads([first, second]);
    localStorage.setItem("other-app-preference", "keep-me");
    sessionStorage.setItem("other-session-data", "keep-session");
    expect(clearHistory(true)).toBe("");
    expect(localStorage.getItem("caellum-finance-conversations-v1")).toBeNull();
    expect(localStorage.getItem("other-app-preference")).toBe("keep-me");
    expect(sessionStorage.getItem("other-session-data")).toBe("keep-session");
    const restored = loadOrCreateThreads().threads;
    expect(restored).toHaveLength(1);
    expect(restored[0]?.id).not.toBe(first.id);
    expect(restored[0]?.id).not.toBe(second.id);
    expect(restored[0]?.messages).toHaveLength(1);
  });
  it("preserves history and reports storage deletion failure", () => {
    const thread = createThread();
    saveThreads([thread]);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("Denied");
    });
    expect(clearHistory(true)).not.toBe("");
    expect(loadOrCreateThreads().threads[0]?.id).toBe(thread.id);
  });
});
