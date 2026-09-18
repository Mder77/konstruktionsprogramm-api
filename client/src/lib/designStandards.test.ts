import { describe, expect, it } from "vitest";
import { buildStandardsGuidance } from "./designStandards";

describe("design standards guidance", () => {
  it("keeps the output explicitly preliminary", () => {
    const guidance = buildStandardsGuidance(["EN_13445", "EN_1090", "FATIGUE_SCREENING"], ["pressure_cycle", "welded_detail"], "Druckbehälter mit Stutzen");
    expect(guidance.warnings[0]).toContain("NUR VORAUSLEGUNG");
    expect(guidance.openQuestions).toContain("Stutzenverstärkung und lokale Spannungen");
    expect(guidance.openQuestions).toContain("WPK, Prüfplan und Ausführungsdokumentation");
  });
});
