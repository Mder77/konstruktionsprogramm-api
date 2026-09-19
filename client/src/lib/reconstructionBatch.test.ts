import { describe, expect, it } from "vitest";
import { createReconstructionBatch, createReconstructionJob, prioritizeBatch, reconcileBom, resumeBatch, retryJob, summarizeBatch } from "./reconstructionBatch";

describe("2D to 3D reconstruction batch", () => {
  const source = { fileName: "Rahmen.pdf", fileType: "pdf" as const, pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front", "top", "side"] as Array<"front" | "top" | "side" | "section" | "detail">, billOfMaterialsDetected: true, ocrRequired: true, sourceQuality: "clear" as const };
  it("queues a complete source and requests review when information is missing", () => {
    expect(createReconstructionJob(source).stage).toBe("queued");
    const job = createReconstructionJob({ ...source, billOfMaterialsDetected: false });
    expect(job.stage).toBe("review_required");
    expect(job.questions.some(question => question.kind === "bom_mismatch")).toBe(true);
  });
  it("summarizes a batch for background processing", () => {
    const batch = createReconstructionBatch("Altbestand", [source, { ...source, fileName: "Fehlend.dwg", fileType: "dwg", billOfMaterialsDetected: false, sourceQuality: "mixed" }]);
    expect(summarizeBatch(batch)).toMatchObject({ total: 2, queued: 1, reviewRequired: 1, blocked: 0, attempts: 0 });
  });
  it("sorts priorities and resumes at the next unfinished job", () => {
    const batch = createReconstructionBatch("Altbestand", [source]);
    const prioritized = prioritizeBatch({ ...batch, jobs: [{ ...batch.jobs[0], priority: "low" }, { ...batch.jobs[0], id: "urgent", priority: "urgent" }] });
    expect(prioritized.jobs[0]?.priority).toBe("urgent");
    expect(resumeBatch(prioritized).status).toBe("running");
  });
  it("retries only until the configured maximum", () => {
    const job = createReconstructionJob(source);
    expect(retryJob(job).attempt).toBe(1);
    expect(retryJob({ ...job, attempt: 3 }).stage).toBe("blocked");
  });
  it("reconciles quantities against the source bill of materials", () => {
    const parts = [{ sourcePosition: "10", proposedName: "Halterung", proposedPartNumber: "AP-001", geometryStrategy: "parametric_solid" as const, confidence: "high" as const, missingInputs: [] }];
    expect(reconcileBom(parts, [{ position: "10", description: "Halterung", quantity: 1 }])[0]?.status).toBe("matched");
    expect(reconcileBom(parts, [{ position: "10", description: "Halterung", quantity: 2 }])[0]?.status).toBe("quantity_mismatch");
  });
});
