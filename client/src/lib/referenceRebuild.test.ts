import { describe, expect, it } from "vitest";
import { buildReferenceRebuildManifest, classifyReferenceFiles } from "./referenceRebuild";

describe("reference rebuild", () => {
  it("classifies education files as reference-only", () => {
    const files = classifyReferenceFiles(["a.ipt", "b.iam", "c.idw"]);
    expect(files.map(file => file.kind)).toEqual(["ipt", "iam", "idw"]);
    expect(files.every(file => file.disposition === "reference_only")).toBe(true);
  });
  it("creates a protected rebuild manifest without direct copying", () => {
    const manifest = buildReferenceRebuildManifest("Demo", "Neue Anforderungen", classifyReferenceFiles(["a.ipt"]));
    expect(manifest.sourcePolicy).toBe("reference_only_no_geometry_or_iLogic_copy");
    expect(manifest.review.checks).toContain("Keine Education-Geometrie übernommen");
    expect(manifest.outputs).toContain("Demo_Neuaufbau_Skeleton.ipt");
  });
});
