import { describe, expect, it } from "vitest";
import { createReconstructionBatch, createReconstructionJob, summarizeBatch } from "./reconstructionBatch";

describe("2D to 3D reconstruction batch", () => {
  const source = { fileName: "Rahmen.pdf", fileType: "pdf" as const, pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front", "top", "side"] as Array<"front" | "top" | "side" | "section" | "detail">, billOfMaterialsDetected: true, ocrRequired: true };
  it("queues a complete source and requests review when information is missing", () => {
    expect(createReconstructionJob(source).stage).toBe("queued");
    expect(createReconstructionJob({ ...source, billOfMaterialsDetected: false }).stage).toBe("review_required");
  });
  it("summarizes a batch for background processing", () => {
    const batch = createReconstructionBatch("Altbestand", [source, { ...source, fileName: "Fehlend.dwg", fileType: "dwg", billOfMaterialsDetected: false }]);
    expect(summarizeBatch(batch)).toMatchObject({ total: 2, queued: 1, reviewRequired: 1, blocked: 0 });
  });
});
