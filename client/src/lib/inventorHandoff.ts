import { planSpatialModules, type SpatialPlannerModule } from "./spatialSkeleton";
import type { PlannerModule } from "./skeletonPlanner";

export type InventorHandoffManifest = {
  format: "konstruktionsprogramm.inventor-handoff.v1";
  projectName: string;
  description: string;
  createdAt: string;
  status: "prepared" | "approved";
  mainSkeleton: string;
  mainCoordinateSystem: "WCS";
  modules: Array<SpatialPlannerModule & { suggestedFileName: string; inventorAction: "create_skeleton" | "insert_finished_part" }>;
  nextStep: string;
};

export function buildInventorHandoff(projectName: string, description: string, modules: PlannerModule[], now = new Date()): InventorHandoffManifest {
  const safeProject = projectName.trim() || "Neue_Industrieanlage";
  const mainSkeleton = `${safeProject}_Skeleton.ipt`;
  const spatialModules = planSpatialModules(modules, mainSkeleton);
  return {
    format: "konstruktionsprogramm.inventor-handoff.v1",
    projectName: safeProject,
    description,
    createdAt: now.toISOString(),
    status: "prepared",
    mainSkeleton,
    mainCoordinateSystem: "WCS",
    modules: spatialModules.map(module => ({
      ...module,
      suggestedFileName: `${safeProject}_${module.name.replace(/\s+/g, "_")}.ipt`,
      // Ein Fertigteil darf erst eingesetzt werden, wenn eine konkrete,
      // freigegebene Recherchequelle im Manifest hinterlegt ist. Da der
      // Planer aktuell keine solche Quelle übergibt, wird jedes Modul sicher
      // als eigene Konstruktion an Inventor übergeben.
      inventorAction: "create_skeleton",
    })),
    nextStep: "Lokaler Inventor-Connector muss zuerst WCS/UCS-Platzierungen und Abhängigkeiten prüfen; danach werden Dateien in der vorgesehenen räumlichen Lage erzeugt.",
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
