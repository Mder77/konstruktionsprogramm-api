import { describe, expect, it } from "vitest";
import { planSpatialModules } from "./spatialSkeleton";
import type { PlannerModule } from "./skeletonPlanner";

describe("spatial skeleton planning", () => {
  it("places known modules on named UCS positions instead of a shared origin", () => {
    const modules: PlannerModule[] = [
      { id: 1, name: "Serverraum", kind: "subassembly", quantity: 1, description: "", effort: "high", skeletonUse: "recommended", decision: "skeleton", rationale: "" },
      { id: 2, name: "Server", kind: "repeatable_unit", quantity: 24, description: "", effort: "high", skeletonUse: "recommended", decision: "skeleton", rationale: "" },
    ];
    const planned = planSpatialModules(modules, "Industrieanlage_Skeleton.ipt");
    expect(planned[0]?.placement.coordinateSystem).toBe("UCS_Serverraum");
    expect(planned[0]?.placement.parentSkeleton).toBe("Industrieanlage_Skeleton.ipt");
    expect(planned[1]?.placement.pattern).toMatchObject({ columns: 4, rows: 6 });
    expect(planned[1]?.placement.dependencies).toContain("Serverraum");
    expect(planned[0]?.placement.x).not.toBe(planned[1]?.placement.x);
  });
});
