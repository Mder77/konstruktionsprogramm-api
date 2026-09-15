import { describe, expect, it } from "vitest";
import { buildInventorHandoff } from "./inventorHandoff";

describe("Inventor handoff", () => {
  it("creates a manifest with explicit Inventor actions", () => {
    const manifest = buildInventorHandoff("Industrieanlage", "Container mit Serverraum", [{ id: 1, name: "Serverraum", kind: "subassembly", quantity: 1, description: "Regale", effort: "high", skeletonUse: "recommended", decision: "skeleton", rationale: "Leitgeometrie" }], new Date("2026-01-01T00:00:00Z"));
    expect(manifest.mainSkeleton).toBe("Industrieanlage_Skeleton.ipt");
    expect(manifest.modules[0]).toMatchObject({ suggestedFileName: "Industrieanlage_Serverraum.ipt", inventorAction: "create_skeleton" });
    expect(manifest.format).toBe("konstruktionsprogramm.inventor-handoff.v1");
  });
});
