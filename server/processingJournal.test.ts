import { describe, expect, it } from "vitest";
import { buildProcessingJournal, createProcessingFile, updateProcessingFile } from "../client/src/lib/processingJournal";

describe("CAD processing journal", () => {
  it("derives conversion jobs and outputs from file types", () => {
    const pdf = createProcessingFile("Altbestand.pdf");
    const iam = createProcessingFile("Anlage.iam", 1);
    const idw = createProcessingFile("Anlage.idw", 2);
    expect(pdf.task).toBe("pdf_to_inventor_rebuild");
    expect(pdf.outputs).toContain("Altbestand_Neuaufbau.iam");
    expect(iam.task).toBe("iam_to_excel_bom");
    expect(iam.outputs).toContain("Anlage_Stueckliste.xlsx");
    expect(idw.task).toBe("idw_to_pdf");
  });

  it("supports a variant copy with preserved standard references", () => {
    const source = createProcessingFile("Rahmen.iam");
    const variant = updateProcessingFile(source, { task: "copy_variant", referencePolicy: "preserve_external_reference", targetName: "Rahmen_Variante.iam" });
    const journal = buildProcessingJournal("Rahmen_Variante", "C:/Quelle", "C:/Ziel", [variant]);
    expect(journal.status).toBe("ready_for_approval");
    expect(journal.copyStrategy).toBe("vault_like_reference_preservation");
    expect(journal.files[0]?.referencePolicy).toBe("preserve_external_reference");
    expect(journal.humanReviewRequired).toBe(true);
  });
});
