import { describe, expect, it } from "vitest";
import { DEFAULT_LOCAL_AI_SETTINGS, constructionPrompt } from "./localAiClient";

describe("local AI browser client", () => {
  it("uses local-only defaults", () => {
    expect(DEFAULT_LOCAL_AI_SETTINGS.ollamaUrl).toBe("http://127.0.0.1:11434");
    expect(DEFAULT_LOCAL_AI_SETTINGS.whisperUrl).toBe("http://127.0.0.1:8178");
    expect(DEFAULT_LOCAL_AI_SETTINGS.model).toBe("qwen3:14b");
  });

  it("keeps the skeleton rule in the construction prompt", () => {
    expect(constructionPrompt("Container mit Serverraum")).toContain("Skeleton-Architekturplan");
    expect(constructionPrompt("Container")).toContain("skeletonPolicy");
  });
});
