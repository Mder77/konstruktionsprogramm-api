import { describe, expect, it } from "vitest";
import { buildManufacturingJournal, suggestJournalRow } from "./manufacturingJournal";

describe("manufacturing journal", () => {
  it("routes sheet metal, turning and assemblies to suitable outputs", () => {
    expect(suggestJournalRow("plate.ipt", "sheet_metal", "housing").discipline).toBe("laser_cutting");
    expect(suggestJournalRow("shaft.ipt", "turned_part", "drive").drawingOutputs).toContain("shaft.ipt_Drehzeichnung.pdf");
    expect(suggestJournalRow("frame.iam", "assembly", "vehicle").drawingOutputs).toContain("frame.iam_Stueckliste.xlsx");
  });
  it("creates editable rows and links source reports", () => {
    const journal = buildManufacturingJournal("Demo", "vehicle", ["sizing.json"], [{ fileName: "plate.ipt", kind: "sheet_metal" }]);
    expect(journal.rows[0]?.editable).toBe(true);
    expect(journal.sourceReports).toContain("sizing.json");
    expect(journal.openQuestions.some(question => question.includes("Werkstoffe"))).toBe(true);
  });
});
