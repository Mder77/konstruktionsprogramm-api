import { describe, expect, it } from "vitest";
import { buildDrawingPlan } from "./manufacturingDrawings";
import { suggestJournalRow } from "./manufacturingJournal";

describe("manufacturing drawings", () => {
  it("creates IDW and PDF plans for turned parts", () => {
    const plan = buildDrawingPlan(suggestJournalRow("Passbohrung_Reibahle.ipt", "turned_part", "bearing"));
    expect(plan.idwFile).toContain(".idw");
    expect(plan.pdfFile).toContain(".pdf");
    expect(plan.operations).toContain("turning");
    expect(plan.operations).toContain("reaming");
  });
  it("creates weldment annotations and BOM for weld assemblies", () => {
    const plan = buildDrawingPlan(suggestJournalRow("Rahmen.iam", "assembly", "vehicle"), true);
    expect(plan.drawingType).toBe("weldment");
    expect(plan.billOfMaterials).toBe(true);
    expect(plan.operations).toContain("welding");
    expect(plan.weldSymbols.length).toBeGreaterThan(0);
  });
});
