import { describe, expect, it } from "vitest";
import { buildAudioDialogue, buildSingingPrompt, buildSpeechPrompt } from "./audioDialogue";

describe("audio dialogue", () => {
  it("asks about missing audio decisions and suggests options", () => {
    const result = buildAudioDialogue("Produktfilm", ["music"], "Deutsch");
    expect(result.questions.some(question => question.includes("Gesang"))).toBe(true);
    expect(result.questions.some(question => question.includes("gesprochener Text"))).toBe(true);
    expect(result.suggestions.length).toBeGreaterThan(2);
  });
  it("separates speech and singing prompts from spoken content", () => {
    expect(buildSpeechPrompt("Deutsch", "warm", "Willkommen")).toContain(": Willkommen");
    expect(buildSingingPrompt("Deutsch", "ruhig", "Unser Weg", 12)).toContain("Original melody");
  });
});
