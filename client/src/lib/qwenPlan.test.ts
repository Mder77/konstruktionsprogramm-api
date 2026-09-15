import { describe, expect, it } from "vitest";
import { plannerModulesFromQwen } from "./qwenPlan";

describe("Qwen planner mapping", () => {
  it("maps valid modules into planner records", () => {
    const modules = plannerModulesFromQwen({ modules: [{ name: "Serverraum", kind: "subassembly", quantity: 1, effort: "high", skeletonUse: "recommended", decision: "skeleton" }] });
    expect(modules[0]).toMatchObject({ name: "Serverraum", kind: "subassembly", effort: "high", decision: "skeleton" });
  });

  it("normalizes unsafe or incomplete model values", () => {
    const modules = plannerModulesFromQwen({ modules: [{ name: "Container", kind: "unknown", quantity: -2, effort: "unknown" }] });
    expect(modules[0]).toMatchObject({ kind: "subassembly", quantity: 1, effort: "medium", skeletonUse: "reserved" });
  });

  it("returns no modules for malformed payloads", () => {
    expect(plannerModulesFromQwen({ answer: "not a plan" })).toEqual([]);
  });
});
