import { describe, expect, it } from "vitest";
import { evaluateConstructionTestReadiness } from "./constructionTestReadiness";

describe("construction test readiness", () => {
  it("reports planning only before the Windows CAD runtime is verified", () => {
    const report = evaluateConstructionTestReadiness({ localRuntimeDetected: false, inventorVersionDetected: false, workspaceCreated: false, handoffManifestPrepared: true, humanApprovalRecorded: false, backupVerified: false, sampleProjectAvailable: true, unresolvedBlockingFindings: 0 });
    expect(report.status).toBe("planning_only");
    expect(report.canRunComplexPartTest).toBe(false);
    expect(report.blockingReasons.join(" ")).toContain("Windows-PC");
  });

  it("allows a complex part test only when every gate is proven", () => {
    const report = evaluateConstructionTestReadiness({ localRuntimeDetected: true, inventorVersionDetected: true, workspaceCreated: true, handoffManifestPrepared: true, humanApprovalRecorded: true, backupVerified: true, sampleProjectAvailable: true, unresolvedBlockingFindings: 0 });
    expect(report.status).toBe("complex_part_test_ready");
    expect(report.canRunInventor).toBe(true);
    expect(report.canRunComplexPartTest).toBe(true);
  });
});
