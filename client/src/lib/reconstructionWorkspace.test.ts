import { describe, expect, it } from "vitest";
import { createReconstructionBatch, createReconstructionJob } from "./reconstructionBatch";
import { answerQuestion, buildDependencyTree, buildOutputManifest, buildProjectDependencyTree, classifyImportedFiles } from "./reconstructionWorkspace";

describe("reconstruction workspace", () => {
  it("classifies only supported PDF and DWG imports", () => {
    const sources = classifyImportedFiles(["a.pdf", "b.dwg", "notes.txt"]);
    expect(sources).toHaveLength(2);
    expect(sources[0]?.ocrRequired).toBe(true);
  });
  it("answers a blocking question without changing unrelated questions", () => {
    const job = createReconstructionJob({ fileName: "a.pdf", fileType: "pdf", pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front"], billOfMaterialsDetected: false, ocrRequired: true, sourceQuality: "mixed" });
    const question = job.questions[0];
    expect(answerQuestion(job, question!.id, "Ja").questions[0]?.answered).toBe(true);
  });
  it("creates an IAM to IPT to IDW and BOM dependency tree", () => {
    const job = createReconstructionJob({ fileName: "a.pdf", fileType: "pdf", pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front", "top", "side"], billOfMaterialsDetected: true, ocrRequired: true, sourceQuality: "clear" }, [{ sourcePosition: "10", proposedName: "Rahmen", proposedPartNumber: "AP-001", geometryStrategy: "parametric_solid", confidence: "high", missingInputs: [] }]);
    const tree = buildDependencyTree(job);
    expect(tree.type).toBe("iam");
    expect(tree.children.map(child => child.type)).toEqual(["ipt", "bom"]);
    expect(tree.status).toBe("pending");
  });
  it("aggregates multiple assemblies beneath one project root", () => {
    const batch = createReconstructionBatch("Gesamtprojekt", [
      { fileName: "a.pdf", fileType: "pdf", pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front"], billOfMaterialsDetected: true, ocrRequired: true, sourceQuality: "clear" },
      { fileName: "b.dwg", fileType: "dwg", pagesOrLayouts: ["Layout 1"], viewsDetected: ["front"], billOfMaterialsDetected: false, ocrRequired: false, sourceQuality: "mixed" },
    ]);
    const root = buildProjectDependencyTree(batch);
    expect(root.type).toBe("project");
    expect(root.children).toHaveLength(2);
    expect(root.status).toBe("review");
  });
  it("creates a planned output manifest", () => {
    const batch = createReconstructionBatch("Test", [{ fileName: "a.pdf", fileType: "pdf", pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front"], billOfMaterialsDetected: true, ocrRequired: true, sourceQuality: "clear" }]);
    const manifest = buildOutputManifest(batch);
    expect(manifest.format).toBe("konstruktionsprogramm.reconstruction-output.v1");
    expect(manifest.outputs.map(output => output.kind)).toEqual(["iam", "idw", "pdf", "bom"]);
  });
});
