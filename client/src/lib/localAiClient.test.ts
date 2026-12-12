import { describe, expect, it } from "vitest";
import { cleanWhisperTranscript, DEFAULT_LOCAL_AI_SETTINGS, DEFAULT_WHISPER_PROMPT, GENERAL_HANDBOOK_INSTRUCTIONS, LOCAL_AI_BRIDGE_TIMEOUT_MS, constructionPrompt } from "./localAiClient";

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

  it("includes the handbook hierarchy and local safety rules", () => {
    expect(GENERAL_HANDBOOK_INSTRUCTIONS).toContain("Standard-Handbuch, Firmenregeln, Benutzerregeln, Projektregeln");
    expect(constructionPrompt("Druckbehälter")).toContain("keine ungeklärte externe Übertragung");
    expect(constructionPrompt("Druckbehälter")).toContain("prüfpflichtige Kandidaten");
  });

  it("allows native Ollama startup and local model generation to finish", () => {
    expect(LOCAL_AI_BRIDGE_TIMEOUT_MS).toBe(150_000);
    expect(LOCAL_AI_BRIDGE_TIMEOUT_MS).toBeGreaterThan(120_000);
  });

  it("provides German technical context for dialect transcription and removes noise markers", () => {
    expect(DEFAULT_WHISPER_PROMPT).toContain("regionalen deutschen Aussprachen");
    expect(DEFAULT_WHISPER_PROMPT).toContain("Megawatt");
    expect(cleanWhisperTranscript("[Musik]  Ähm  Megawatt  *Klingel* äh Leistung")).toBe("Megawatt Leistung");
  });
});
