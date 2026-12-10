import { describe, expect, it } from "vitest";
import { buildReferenceRebuildManifest, classifyReferenceFiles } from "../client/src/lib/referenceRebuild";

describe("reference rebuild workflow", () => {
  it("classifies drawing, image, Inventor, SolidWorks and STEP sources", () => {
    const files = classifyReferenceFiles([
      "anlage.pdf", "ansicht.jpg", "teil.ipt", "baugruppe.iam", "zeichnung.idw",
      "teil.sldprt", "baugruppe.sldasm", "zeichnung.slddrw", "modell.step", "plan.dgn",
    ], "education");

    expect(files.map(file => file.kind)).toEqual([
      "pdf", "image", "ipt", "iam", "idw", "sldprt", "sldasm", "slddrw", "step", "dgn",
    ]);
    expect(files.every(file => file.disposition === "reference_only")).toBe(true);
  });

  it("requires a new independent output set and human/legal review", () => {
    const files = classifyReferenceFiles(["education.iam", "education.idw"], "education");
    const manifest = buildReferenceRebuildManifest("NeuesProjekt", "Baugruppe neu parametrisch aufbauen", files);

    expect(manifest.format).toBe("konstruktionsprogramm.reference-rebuild.v2");
    expect(manifest.independencePolicy).toBe("new_files_new_parameters_new_references");
    expect(manifest.outputs.some(output => output.endsWith("_Neuaufbau_Baugruppe.iam"))).toBe(true);
    expect(manifest.review.checks).toContain("Keine Geometrie, Skizzen oder iLogic direkt kopiert");
    expect(manifest.legalNotice).toContain("Lizenz");
  });
});
