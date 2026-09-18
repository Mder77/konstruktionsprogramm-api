import { describe, expect, it } from "vitest";
import { buildAudioManifest, buildAudioPrompt } from "./audioStudio";

describe("audio studio", () => {
  it("creates local AI music, nature and company intro cues", () => {
    const manifest = buildAudioManifest("Demo", "ruhig und hochwertig", "Produktfilm", true, true);
    expect(manifest.license.origin).toBe("local_ai_generated");
    expect(manifest.license.thirdPartySamples).toBe(false);
    expect(manifest.cues.some(cue => cue.kind === "music")).toBe(true);
    expect(manifest.cues.some(cue => cue.kind === "nature_sound")).toBe(true);
    expect(manifest.cues.some(cue => cue.kind === "company_intro")).toBe(true);
  });
  it("uses instrumental and copyright-safe directives", () => {
    const prompt = buildAudioPrompt("company_intro", "modern", "brand intro", 8);
    expect(prompt).toContain("Instrumental only");
    expect(prompt).toContain("no copyrighted melody");
  });
});
