import type { PlannerModule } from "./skeletonPlanner";
import type { InventorHandoffManifest } from "./inventorHandoff";

export type ConstructionProject = {
  id: string;
  name: string;
  description: string;
  status: "created";
  createdAt: string;
  mainSkeleton: string;
  modules: PlannerModule[];
  manifestFileName: string;
  generatedFiles: string[];
};

export function createLocalConstructionProject(
  manifest: InventorHandoffManifest,
  now = new Date(),
): ConstructionProject {
  const id = `KP-${now.toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`;
  const generatedFiles = [
    manifest.mainSkeleton,
    `${manifest.projectName}.iam`,
    ...manifest.modules.map(module => module.suggestedFileName),
    `${manifest.projectName}_Uebergabe.xlsx`,
  ];
  return {
    id,
    name: manifest.projectName,
    description: manifest.description,
    status: "created",
    createdAt: now.toISOString(),
    mainSkeleton: manifest.mainSkeleton,
    modules: manifest.modules,
    manifestFileName: `${manifest.projectName}_inventor-handoff.json`,
    generatedFiles: Array.from(new Set(generatedFiles)),
  };
}

export function saveLocalConstructionProject(project: ConstructionProject) {
  localStorage.setItem("constructionProject", JSON.stringify(project));
  localStorage.setItem("constructionProjectStatus", "created");
}

export function loadLocalConstructionProject(): ConstructionProject | null {
  try {
    const value = localStorage.getItem("constructionProject");
    return value ? (JSON.parse(value) as ConstructionProject) : null;
  } catch {
    return null;
  }
}
