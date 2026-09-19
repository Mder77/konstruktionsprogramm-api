import { describe, expect, it } from "vitest";
import { createReconstructionBatch, createReconstructionJob } from "./reconstructionBatch";
import { buildProjectDependencyTree } from "./reconstructionWorkspace";
import { bulkApprovableJobs, exportJournalCsv, filterDependencyTree, isConflictFree, moveDependency, persistAnswer, recordReviewChange, summarizeReviewJournal } from "./reconstructionReview";

describe("reconstruction review center", () => {
  const source = { fileName: "a.pdf", fileType: "pdf" as const, pagesOrLayouts: ["Blatt 1"], viewsDetected: ["front"] as Array<"front" | "top" | "side" | "section" | "detail">, billOfMaterialsDetected: true, ocrRequired: true, sourceQuality: "clear" as const };
  it("recognizes a conflict-free job", () => expect(isConflictFree(createReconstructionJob(source))).toBe(true));
  it("offers conflict-free jobs for bulk approval", () => expect(bulkApprovableJobs(createReconstructionBatch("Test", [source]))).toHaveLength(1));
  it("keeps matching branches when filtering the project tree", () => { const batch = createReconstructionBatch("Test", [source, { ...source, fileName: "b.dwg", fileType: "dwg", billOfMaterialsDetected: false, sourceQuality: "mixed" }]); const tree = buildProjectDependencyTree(batch); const filtered = filterDependencyTree(tree, "review"); expect(filtered?.children).toHaveLength(1); });
  it("summarizes journal events", () => { const entries = [recordReviewChange("a", "Baugruppe A", "pending", "approved"), recordReviewChange("b", "Teil B", "pending", "blocked")]; expect(summarizeReviewJournal(entries)).toEqual({ total: 2, approved: 1, questions: 0, blocked: 1 }); });
  it("persists the latest answer per question", () => { const first = persistAnswer([], "job-1", "q-1", "Stahl"); const second = persistAnswer(first, "job-1", "q-1", "Edelstahl"); expect(second).toHaveLength(1); expect(second[0]?.answer).toBe("Edelstahl"); });
  it("exports a semicolon-separated journal compatible with Excel", () => { const csv = exportJournalCsv([recordReviewChange("a", "Teil A", "pending", "approved", "geprüft")]); expect(csv).toContain("Position"); expect(csv).toContain("Teil A"); expect(csv).toContain(";"); });
  it("moves a dependency beneath another parent without changing its identity", () => { const root = { id: "root", children: [{ id: "a", children: [{ id: "part", children: [] }] }, { id: "b", children: [] }] }; const moved = moveDependency(root, "part", "b"); expect(moved.children[0]?.children).toHaveLength(0); expect(moved.children[1]?.children[0]?.id).toBe("part"); });
});
