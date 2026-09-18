import { describe, expect, it } from "vitest";
import { buildCopyReferencePlan, buildRenameOperation, executeRenamePlan, validateRenameOperation } from "./fileRenameRepair";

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
  it("repairs references against the complete old-to-new copy map", () => {
    const plan = buildCopyReferencePlan({ "Rahmen.iam": "AP-1000_Rahmen.iam", "Seitenplatte.ipt": "AP-1001_Seitenplatte.ipt", "Rahmen.idw": "AP-Z-1000_Rahmen.idw" }, [{ sourceFile: "Rahmen.iam", referenceType: "assembly_child", targetFile: "Seitenplatte.ipt" }, { sourceFile: "Rahmen.idw", referenceType: "drawing_model", targetFile: "Rahmen.iam" }]);
    expect(plan.references.map(reference => reference.repairedTargetFile)).toEqual(["AP-1001_Seitenplatte.ipt", "AP-1000_Rahmen.iam"]);
    expect(plan.references.every(reference => reference.status === "planned")).toBe(true);
  });
});
