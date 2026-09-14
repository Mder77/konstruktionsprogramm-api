import { describe, expect, it } from "vitest";
import { planSkeletonArchitecture } from "./services/skeletonArchitecture";

describe("skeleton architecture", () => {
  it("requires a main skeleton and one skeleton per declared module", () => {
    const plan = planSkeletonArchitecture("Industrieanlage", [
      { name: "Servercontainer", kind: "environment" },
      { name: "Serverraum", kind: "subassembly" },
      { name: "Server", kind: "repeatable_unit", quantity: 24 },
      { name: "Wärmekraftwerk", kind: "environment" },
    ]);

    expect(plan.skeletonPolicy).toBe("required_for_large_assemblies");
    expect(plan.firstQuestion).toContain("eigenes Skeleton");
    expect(plan.mainAssembly.skeletonFileName).toBe("Industrieanlage_Skeleton.ipt");
    expect(plan.modules).toHaveLength(4);
    expect(plan.modules.every(module => module.skeletonRequired)).toBe(true);
    expect(plan.modules[2]?.quantity).toBe(24);
    expect(plan.modules[2]?.repeatable).toBe(true);
  });
});
