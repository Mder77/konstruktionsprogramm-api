import type { PlannerModule } from "./skeletonPlanner";

export type Placement = {
  coordinateSystem: string;
  x: number;
  y: number;
  z: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  parentSkeleton: string;
  dependencies: string[];
  pattern?: { columns: number; rows: number; spacingX: number; spacingY: number };
};

export type SpatialPlannerModule = PlannerModule & { placement: Placement };

const placementDefaults: Record<string, Omit<Placement, "parentSkeleton">> = {
  Container: { coordinateSystem: "UCS_Container", x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: [] },
  Serverraum: { coordinateSystem: "UCS_Serverraum", x: 2400, y: 1200, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: ["Container"] },
  Server: { coordinateSystem: "UCS_Server", x: 2600, y: 1400, z: 300, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: ["Serverraum", "Serverregale"], pattern: { columns: 4, rows: 6, spacingX: 600, spacingY: 1000 } },
  Serverregale: { coordinateSystem: "UCS_Serverregale", x: 2500, y: 1300, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: ["Serverraum"] },
  Wärmekraftwerk: { coordinateSystem: "UCS_Waermekraftwerk", x: 7000, y: 1000, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: ["Container"] },
  Industriekamin: { coordinateSystem: "UCS_Industriekamin", x: 11000, y: 1000, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: ["Wärmekraftwerk"] },
  Trafostation: { coordinateSystem: "UCS_Trafostation", x: 7000, y: 5000, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: ["Wärmekraftwerk"] },
};

export function planSpatialModules(modules: PlannerModule[], mainSkeleton: string): SpatialPlannerModule[] {
  return modules.map((module, index) => {
    const base = placementDefaults[module.name] ?? { coordinateSystem: `UCS_${module.name.replace(/\s+/g, "_")}`, x: index * 1500, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, dependencies: [] };
    return { ...module, placement: { ...base, parentSkeleton: mainSkeleton } };
  });
}
