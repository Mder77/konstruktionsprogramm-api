import { PlannerModule } from "./skeletonPlanner";

export type InventorHandoffManifest = {
  format: "konstruktionsprogramm.inventor-handoff.v1";
  projectName: string;
  description: string;
  createdAt: string;
  status: "prepared";
  mainSkeleton: string;
  modules: Array<PlannerModule & { suggestedFileName: string; inventorAction: "create_skeleton" | "insert_finished_part" }>;
  nextStep: string;
};

export function buildInventorHandoff(projectName: string, description: string, modules: PlannerModule[], now = new Date()): InventorHandoffManifest {
  const safeProject = projectName.trim() || "Neue_Industrieanlage";
  return {
    format: "konstruktionsprogramm.inventor-handoff.v1",
    projectName: safeProject,
    description,
    createdAt: now.toISOString(),
    status: "prepared",
    mainSkeleton: `${safeProject}_Skeleton.ipt`,
    modules: modules.map(module => ({
      ...module,
      suggestedFileName: `${safeProject}_${module.name.replace(/\\s+/g, "_")}.ipt`,
      inventorAction: module.decision === "finished_part" ? "insert_finished_part" : "create_skeleton",
    })),
    nextStep: "Lokaler Inventor-Connector muss dieses Manifest ausführen und die erzeugten Dateien in Inventor öffnen.",
  };
}

export function downloadInventorHandoff(manifest: InventorHandoffManifest) {
  const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${manifest.projectName}_inventor-handoff.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
