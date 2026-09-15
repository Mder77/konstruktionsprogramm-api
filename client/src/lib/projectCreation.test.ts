import { describe, expect, it } from "vitest";
import { buildInventorHandoff } from "./inventorHandoff";
import { createLocalConstructionProject } from "./projectCreation";
import type { PlannerModule } from "./skeletonPlanner";

const modules: PlannerModule[] = [{
  id: 1,
  name: "Serverraum",
  kind: "subassembly",
  quantity: 1,
  description: "Regale und Server",
  effort: "high",
  skeletonUse: "recommended",
  decision: "skeleton",
  rationale: "Eigene Leitgeometrie erforderlich.",
}];

describe("local construction project creation", () => {
  it("creates a persistent-ready project package from the handoff manifest", () => {
    const manifest = buildInventorHandoff("Industrieanlage", "Testanlage", modules, new Date("2026-09-15T16:00:00.000Z"));
    const project = createLocalConstructionProject(manifest, new Date("2026-09-15T16:01:02.000Z"));
    expect(project.id).toBe("KP-20260915160102");
    expect(project.status).toBe("created");
    expect(project.generatedFiles).toContain("Industrieanlage_Skeleton.ipt");
    expect(project.generatedFiles).toContain("Industrieanlage.iam");
    expect(project.modules).toHaveLength(1);
  });
});
