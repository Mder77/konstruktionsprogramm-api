import { plannerModulesFromQwen } from "./qwenPlan";

export type JournalRow = {
  id: number;
  type: string;
  source: string;
  target: string;
  number: string;
  action: string;
  status: string;
};

export function journalFromLocalQwen(): { projectName: string; description: string; rows: JournalRow[] } | null {
  try {
    const raw = localStorage.getItem("constructionPlannerQwenResult");
    const modules = plannerModulesFromQwen(raw ? JSON.parse(raw) : null);
    if (!modules.length) return null;
    const projectName = localStorage.getItem("constructionProjectName") || "Neue Industrieanlage";
    const description = localStorage.getItem("constructionPlannerDescription") || "";
    const rows: JournalRow[] = [
      { id: 1, type: "Skeleton", source: `${projectName}_Skeleton.ipt`, target: `${projectName}_Skeleton.ipt`, number: "—", action: "Neu anlegen", status: "Entwurf" },
      ...modules.map((module, index) => ({
        id: index + 2,
        type: module.decision === "finished_part" ? "Fertigteil" : module.kind === "environment" ? "Umgebung" : module.kind === "repeatable_unit" ? "Wiederholmodul" : "Baugruppe",
        source: `${module.name.replace(/\s+/g, "_")}.ipt`,
        target: `${projectName}_${module.name.replace(/\s+/g, "_")}_Skeleton.ipt`,
        number: String(24020001 + index),
        action: module.decision === "finished_part" ? "Einsetzen" : "Konstruktion",
        status: "Qwen geprüft",
      })),
    ];
    return { projectName, description, rows };
  } catch {
    return null;
  }
}
