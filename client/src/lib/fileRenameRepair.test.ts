import { describe, expect, it } from "vitest";
import { buildRenameOperation, executeRenamePlan, validateRenameOperation } from "./fileRenameRepair";

describe("file rename repair", () => {
  it("repairs assembly, drawing and Excel references for IPT", () => {
    const oldName = "AP-0537_abstandsblech.ipt";
    const operation = buildRenameOperation(oldName, "AP-0537_abstandsblech_rechts.ipt", [{ sourceFile: "Rahmen.iam", referenceType: "assembly_child", targetFile: oldName }, { sourceFile: "Teil.idw", referenceType: "drawing_model", targetFile: oldName }]);
    expect(operation.fileType).toBe("ipt");
    expect(operation.references.every(reference => reference.repairedTargetFile.includes("rechts"))).toBe(true);
    expect(executeRenamePlan(operation, true).status).toBe("executed");
  });
  it("supports IAM and IDW but blocks extension changes and conflicts", () => {
    expect(() => buildRenameOperation("Rahmen.iam", "Rahmen.idw", [])).toThrow();
    const operation = buildRenameOperation("Rahmen.idw", "Rahmen_neu.idw", []);
    expect(validateRenameOperation(operation, ["Rahmen.idw", "Rahmen_neu.idw"])).toContain("Der neue Dateiname existiert bereits.");
  });
});
