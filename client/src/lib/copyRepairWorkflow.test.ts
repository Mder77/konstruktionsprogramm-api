import { describe, expect, it } from "vitest";
import { approveCopyRepairWorkflow, buildCopyRepairWorkflow, rollbackCopyRepairWorkflow } from "./copyRepairWorkflow";

describe("copy repair workflow", () => {
  const rows = [{ sourceFile: "Rahmen.iam", targetFile: "AP-1000_Rahmen.iam", fileType: "iam" as const, action: "copy" as const, references: ["Seitenplatte.ipt"], repairedReferences: ["AP-1001_Seitenplatte.ipt"], status: "verified" as const, note: "geprüft" }];
  it("requires approval before execution and preserves audit gates", () => {
    const workflow = buildCopyRepairWorkflow("Quelle", "Kopie", rows);
    expect(workflow.status).toBe("planned");
    expect(workflow.gates).toContain("Backup erstellt");
    expect(approveCopyRepairWorkflow(workflow).status).toBe("approved");
  });
  it("records rollback without touching the source project", () => {
    const rolledBack = rollbackCopyRepairWorkflow(buildCopyRepairWorkflow("Quelle", "Kopie", rows));
    expect(rolledBack.status).toBe("rolled_back");
    expect(rolledBack.audit).toContain("Originalprojekt bleibt unverändert");
  });
});
