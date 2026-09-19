import type { ManufacturingJournalRow } from "./manufacturingJournal";

export type ManufacturingOrderKind = "work_order" | "cutting_order" | "purchase_specification";
export type ManufacturingOrder = {
  id: string;
  rowId: string;
  fileName: string;
  kind: ManufacturingOrderKind;
  workCenter: string;
  title: string;
  pdfFile: string;
  qrPayload: string;
  referencedDocuments: string[];
  instructions: string[];
  status: "draft" | "review_required";
};

const baseName = (fileName: string) => fileName.replace(/\.[^.]+$/, "");

export function buildManufacturingOrder(row: ManufacturingJournalRow, projectName: string): ManufacturingOrder {
  const base = baseName(row.fileName);
  const isPurchased = row.fabricationMode === "purchased" || row.discipline === "purchasing";
  const isCutOnly = !isPurchased && row.kind === "raw_stock" && row.drawingOutputs.length === 0;
  const kind: ManufacturingOrderKind = isPurchased ? "purchase_specification" : isCutOnly ? "cutting_order" : "work_order";
  const title = isPurchased ? `Einkaufsspezifikation · ${base}` : isCutOnly ? `Zuschnittauftrag · ${base}` : `Fertigungsauftrag · ${base}`;
  const pdfFile = `${base}_${kind}.pdf`;
  const qrPayload = `konstruktionsprogramm://auftrag/${encodeURIComponent(projectName)}/${encodeURIComponent(row.id)}`;
  const referencedDocuments = isPurchased ? [row.specification, ...row.drawingOutputs] : [...row.drawingOutputs, `${base}_Arbeitsanweisung.txt`];
  const instructions = isPurchased
    ? ["Spezifikation und Lieferumfang prüfen", `Werkstoff / Norm: ${row.materialSuggestion}`, "Lieferant, Prüfzeugnis und Wareneingang dokumentieren"]
    : isCutOnly
      ? [`Rohmaterial: ${row.materialSuggestion}`, `Zuschnittmaß prüfen: ${row.rawDimensions ?? "Maße aus Stückliste übernehmen"}`, "Kanten entgraten und Maßprüfung dokumentieren", "Zuschnittauftrag nach Abschluss rückmelden"]
      : ["Aktuelle Fertigungszeichnung und verknüpfte Unterlagen verwenden", `Arbeitsplatz: ${row.workCenter}`, `Werkstoff: ${row.materialSuggestion}`, ...row.workPreparation, "Maße, Oberfläche und Prüfmerkmale dokumentieren", "Arbeitsauftrag nach Abschluss rückmelden"];
  return { id: `${row.id}-${kind}`, rowId: row.id, fileName: row.fileName, kind, workCenter: row.workCenter, title, pdfFile, qrPayload, referencedDocuments, instructions, status: "review_required" };
}

export function buildManufacturingOrders(rows: ManufacturingJournalRow[], projectName: string): ManufacturingOrder[] {
  return rows.map(row => buildManufacturingOrder(row, projectName));
}
