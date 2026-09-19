import { describe, expect, it } from "vitest";
import { createReconstructionBatch, createReconstructionJob } from "./reconstructionBatch";
import { buildProjectDependencyTree } from "./reconstructionWorkspace";
import { bulkApprovableJobs, filterDependencyTree, isConflictFree, recordReviewChange, summarizeReviewJournal } from "./reconstructionReview";

describe("reconstruction review center", () => {
  const source = { fileName: "a.pdf", fileType: "pdf" as const, pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front"] as Array<"front" | "top" | "side" | "section" | "detail">, billOfMaterialsDetected: true, ocrRequired: true, sourceQuality: "clear" as const };
  it("recognizes a conflict-free job", () => expect(isConflictFree(createReconstructionJob(source))).toBe(true));
  it("offers conflict-free jobs for bulk approval", () => expect(bulkApprovableJobs(createReconstructionBatch("Test", [source]))).toHaveLength(1));
  it("keeps matching branches when filtering the project tree", () => {
    const batch = createReconstructionBatch("Test", [source, { ...source, fileName: "b.dwg", fileType: "dwg", billOfMaterialsDetected: false, sourceQuality: "mixed" }]);
    const tree = buildProjectDependencyTree(batch);
    const filtered = filterDependencyTree(tree, "review");
    expect(filtered?.children).toHaveLength(1);
  });
  it("summarizes journal events", () => {
    const entries = [recordReviewChange("a", "Baugruppe A", "pending", "approved"), recordReviewChange("b", "Teil B", "pending", "blocked")];
    expect(summarizeReviewJournal(entries)).toEqual({ total: 2, approved: 1, questions: 0, blocked: 1 });
  });
});
