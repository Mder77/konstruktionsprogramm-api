import { describe, expect, it } from "vitest";
import { buildNumberingConfig, previewNumbering } from "./numberingRules";
import { buildProjectManagementWorkflow } from "./projectManagement";

describe("project management and numbering", () => {
  it("keeps file and drawing numbers independent", () => {
    const config = buildNumberingConfig("AP", 537, "KD-Z", 900);
    const preview = previewNumbering(config);
    expect(preview.files[0]).toBe("AP-0537");
    expect(preview.drawings[0]).toBe("KD-Z-00900");
  });
  it("creates approval gates and responsibilities", () => {
    const workflow = buildProjectManagementWorkflow("Demo");
    expect(workflow.tasks.some(task => task.responsible === "project_management")).toBe(true);
    expect(workflow.gates.some(gate => gate.stage === "drawing_release")).toBe(true);
    expect(workflow.warnings[0]).toContain("Ingenieurprüfung");
  });
});
