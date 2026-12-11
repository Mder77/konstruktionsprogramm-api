import type { DrawingPlan } from "./manufacturingDrawings";
import type { ManufacturingJournal } from "./manufacturingJournal";
import type { ManufacturingOrder } from "./manufacturingOrders";

export type ManufacturingExecutionManifest = {
  format: "konstruktionsprogramm.manufacturing-execution.v1";
  projectName: string;
  createdAt: string;
  approval: "pending" | "approved";
  classification: Array<{ fileName: string; type: "purchased_part" | "raw_stock" | "manufactured_part" | "assembly"; material: string; discipline: string; approved: boolean }>;
  billOfMaterials: ManufacturingJournal["rows"];
  drawingPlans: DrawingPlan[];
  manufacturingOrders: ManufacturingOrder[];
  requiredHumanChecks: string[];
};

export function buildManufacturingExecutionManifest(journal: ManufacturingJournal, drawingPlans: DrawingPlan[], orders: ManufacturingOrder[], now = new Date()): ManufacturingExecutionManifest {
  const classification = journal.rows.map(row => ({ fileName: row.fileName, type: row.kind === "purchased_part" ? "purchased_part" as const : row.kind === "raw_stock" ? "raw_stock" as const : row.kind === "assembly" ? "assembly" as const : "manufactured_part" as const, material: row.materialSuggestion, discipline: row.discipline, approved: row.status === "approved" }));
  const approved = journal.rows.length > 0 && journal.rows.every(row => row.status === "approved") && drawingPlans.every(plan => plan.reviewStatus === "review_required");
  return { format: "konstruktionsprogramm.manufacturing-execution.v1", projectName: journal.projectName, createdAt: now.toISOString(), approval: approved ? "approved" : "pending", classification, billOfMaterials: journal.rows, drawingPlans, manufacturingOrders: orders, requiredHumanChecks: ["Baugruppenstückliste und Mengen prüfen", "Einkaufsteile mit konkreter Quelle, Lizenz und Spezifikation prüfen", "Halbzeuge und Rohzuschnittmaße prüfen", "Werkstoffe, Toleranzen und Oberflächen freigeben", "Fertigungszeichnungen vor Ausgabe fachlich freigeben"] };
}
