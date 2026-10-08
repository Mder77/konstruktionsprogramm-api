import { describe, expect, it } from "vitest";
import { buildLocalAgentManifest, validateLocalAgentManifest } from "./localAgentContract";

describe("local agent contract", () => {
  it("creates an explicitly approved, restricted manifest", () => {
    const manifest = buildLocalAgentManifest({ jobId: "job-1", projectId: "project-1", operation: "inventor_manifest", inputManifestPath: "C:\\Projekt\\job.json", outputDirectory: "C:\\Projekt\\CAD", approvedBy: "reviewer-1", approvalHash: "sha256:abc", now: new Date("2026-10-08T00:00:00Z") });
    const validation = validateLocalAgentManifest(manifest);
    expect(validation.valid).toBe(true);
    expect(manifest.restrictions.noArbitraryShell).toBe(true);
    expect(manifest.restrictions.noNetworkByDefault).toBe(true);
  });

  it("blocks missing approvals and traversal paths", () => {
    const manifest = buildLocalAgentManifest({ jobId: "job-1", projectId: "project-1", operation: "audio_manifest", inputManifestPath: "job.json", outputDirectory: "C:\\Projekt\\..\\other", approvedBy: "", approvalHash: "" });
    const validation = validateLocalAgentManifest(manifest);
    expect(validation.valid).toBe(false);
    expect(validation.errors).toEqual(expect.arrayContaining(["Menschliche Freigabe fehlt.", "Ausgabepfad darf kein Parent-Traversal enthalten."]));
  });
});
