import { describe, expect, it } from "vitest";
import { addSemanticFileNames, analyzeInventorDialogue, buildInventorDialogueManifest } from "./inventorDialogue";
import { buildInventorHandoff } from "./inventorHandoff";

describe("inventor dialogue", () => {
  it("asks for missing required data", () => {
    const result = analyzeInventorDialogue({ projectName: "Demo", applicationCase: "Fahrzeug" });
    expect(result.readyForManifest).toBe(false);
    expect(result.questions.some(question => question.field === "skeletonModules")).toBe(true);
    expect(result.completeness).toBeLessThan(100);
  });
  it("creates a review-required manifest only when required data exists", () => {
    const answers = { projectName: "Demo", applicationCase: "Fahrzeug", mainAssembly: "Hauptbaugruppe", skeletonModules: "Rahmen, Lenkung", dimensions: "2000 x 1000 x 650 mm", materials: "S355", loadCases: "statisch, Bremsen", manufacturing: "Laser, Drehen, Schweißen", drawingStandard: "Kundenvorlage", fileNumberRule: "AP-0537", drawingNumberRule: "Z-00001" };
    const result = buildInventorDialogueManifest(answers);
    expect(result.status).toBe("ready");
    if (result.status === "ready") {
      expect(result.manifest.status).toBe("review_required");
      expect(result.manifest.mainSkeleton).toBe("Demo_Skeleton.ipt");
      expect(result.manifest.modules).toEqual([
        { name: "Rahmen", suggestedFileName: "Rahmen.ipt" },
        { name: "Lenkung", suggestedFileName: "Lenkung.ipt" },
      ]);
    }
  });
  it("stores confirmed semantic names in the review manifest", () => {
    const answers = { projectName: "Demo", applicationCase: "Fahrzeug", mainAssembly: "Hauptbaugruppe", skeletonModules: "Rahmen", dimensions: "2000 mm", loadCases: "statisch", manufacturing: "Schweißen", fileNumberRule: "AP-0537", drawingNumberRule: "Z-00001" };
    const result = buildInventorDialogueManifest(answers);
    expect(result.status).toBe("ready");
    if (result.status === "ready") expect(addSemanticFileNames(result.manifest, ["AP-0537_abstandsblech_links_duenn.ipt"]).semanticFileNames).toHaveLength(1);
  });
  it("does not insert an unverified finished part", () => {
    const handoff = buildInventorHandoff("Demo", "Anlage", [{ id: 1, name: "Rahmen", kind: "subassembly", quantity: 1, description: "Eigenkonstruktion", effort: "low", skeletonUse: "reserved", decision: "finished_part", rationale: "keine Quelle" }]);
    expect(handoff.modules[0].inventorAction).toBe("create_skeleton");
  });
});
