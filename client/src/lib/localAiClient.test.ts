import { describe, expect, it } from "vitest";
import { DEFAULT_LOCAL_AI_SETTINGS, LOCAL_AI_BRIDGE_TIMEOUT_MS, constructionPrompt } from "./localAiClient";

describe("local AI browser client", () => {
  it("uses local-only defaults", () => {
    expect(DEFAULT_LOCAL_AI_SETTINGS.ollamaUrl).toBe("/api/local-ai/ollama");
    expect(DEFAULT_LOCAL_AI_SETTINGS.whisperUrl).toBe("http://127.0.0.1:8178");
    expect(DEFAULT_LOCAL_AI_SETTINGS.model).toBe("qwen3:14b");
  });

  it("keeps the skeleton rule in the construction prompt", () => {
    expect(constructionPrompt("Container mit Serverraum")).toContain("Skeleton-Architekturplan");
    expect(constructionPrompt("Container")).toContain("skeletonPolicy");
  });

  it("allows native Ollama startup and local model generation to finish", () => {
    expect(LOCAL_AI_BRIDGE_TIMEOUT_MS).toBe(150_000);
    expect(LOCAL_AI_BRIDGE_TIMEOUT_MS).toBeGreaterThan(120_000);
  });
});
