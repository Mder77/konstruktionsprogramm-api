import { describe, expect, it } from "vitest";
import { planSkeletonArchitecture } from "./services/skeletonArchitecture";

describe("skeleton architecture", () => {
  it("requires and reserves a skeleton for every declared module", () => {
    const plan = planSkeletonArchitecture(
      "Industrieanlage",
      [
        { name: "Servercontainer", kind: "environment", hasInterfaces: true, hasMultipleComponents: true },
        { name: "Serverraum", kind: "subassembly", description: "Regale und Server-Anbindung" },
        { name: "Server", kind: "repeatable_unit", quantity: 24, hasCustomGeometry: true },
        { name: "Wärmekraftwerk", kind: "environment" },
      ],
      "Serverraum mit Regalen, Anbindung und Wärmekraftwerk in zwei Containern.",
    );

    expect(plan.planVersion).toBe("1.1");
    expect(plan.skeletonPolicy).toBe("required_for_large_assemblies");
    expect(plan.firstQuestion).toContain("Fertigteil");
    expect(plan.constructionDescription).toContain("Serverraum");
    expect(plan.mainAssembly.skeletonFileName).toBe("Industrieanlage_Skeleton.ipt");
    expect(plan.modules).toHaveLength(4);
    expect(plan.modules.every(module => module.skeletonRequired && module.skeletonReserved)).toBe(true);
    expect(plan.modules[0]?.constructionEffort).toBe("high");
    expect(plan.modules[0]?.skeletonUse).toBe("recommended");
    expect(plan.modules[2]?.quantity).toBe(24);
    expect(plan.modules[2]?.repeatable).toBe(true);
  });
});
