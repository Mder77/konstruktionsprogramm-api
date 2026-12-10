export type ProcessorFileType = "pdf" | "ipt" | "iam" | "idw" | "dwg" | "dgn" | "sldprt" | "sldasm" | "slddrw" | "step" | "xlsx" | "other";
export type ProcessorTask = "copy_variant" | "pdf_to_inventor_rebuild" | "reference_to_inventor_rebuild" | "inventor_to_idw" | "idw_to_pdf" | "iam_to_excel_bom";
export type ReferencePolicy = "independent_copy" | "reuse_standard_reference" | "preserve_external_reference";
export type ProcessingStatus = "planned" | "review_required" | "blocked";
export type ProcessingFile = { id: string; sourcePath: string; fileName: string; type: ProcessorFileType; selected: boolean; task: ProcessorTask; referencePolicy: ReferencePolicy; targetName: string; outputs: string[]; status: ProcessingStatus; note: string };
export type ProcessingJournal = { format: "konstruktionsprogramm.processing-journal.v1"; sourceFolder: string; targetFolder: string; projectName: string; files: ProcessingFile[]; copyStrategy: "vault_like_reference_preservation" | "solidworks_style_independent_variant"; backupPath: string; rollbackManifest: string; humanReviewRequired: true; status: "draft" | "ready_for_approval" };

export function inferProcessorFileType(fileName: string): ProcessorFileType {
  const extension = fileName.toLowerCase().split(".").pop();
  const normalized = extension === "stp" ? "step" : extension;
  return (["pdf", "ipt", "iam", "idw", "dwg", "dgn", "sldprt", "sldasm", "slddrw", "step", "xlsx"].includes(normalized ?? "") ? normalized : "other") as ProcessorFileType;
}

export function defaultTaskFor(type: ProcessorFileType): ProcessorTask {
  if (type === "pdf" || type === "dwg" || type === "dgn") return "pdf_to_inventor_rebuild";
  if (["sldprt", "sldasm", "slddrw", "step"].includes(type)) return "reference_to_inventor_rebuild";
  if (type === "iam") return "iam_to_excel_bom";
  if (type === "idw") return "idw_to_pdf";
  return "copy_variant";
}

function outputNames(fileName: string, task: ProcessorTask): string[] {
  const stem = fileName.replace(/\.[^.]+$/, "");
  if (task === "pdf_to_inventor_rebuild" || task === "reference_to_inventor_rebuild") return [`${stem}_Neuaufbau.ipt`, `${stem}_Neuaufbau.iam`, `${stem}_Neuaufbau.idw`, `${stem}_Neuaufbau.pdf`];
  if (task === "inventor_to_idw") return [`${stem}.idw`];
  if (task === "idw_to_pdf") return [`${stem}.pdf`];
  if (task === "iam_to_excel_bom") return [`${stem}_Stueckliste.xlsx`];
  return [`${stem}_Variante`];
}

export function createProcessingFile(sourcePath: string, index = 0): ProcessingFile {
  const fileName = sourcePath.split(/[\\/]/).pop() || sourcePath;
  const type = inferProcessorFileType(fileName);
  const task = defaultTaskFor(type);
  const blocked = type === "other";
  return { id: `PROCESS-${index + 1}-${fileName.replace(/[^a-z0-9]+/gi, "-")}`, sourcePath, fileName, type, selected: true, task, referencePolicy: "independent_copy", targetName: fileName, outputs: outputNames(fileName, task), status: blocked ? "blocked" : "review_required", note: blocked ? "Dateityp nicht freigegeben." : "Aufgabe und Referenzstrategie vor Ausführung prüfen." };
}

export function updateProcessingFile(file: ProcessingFile, patch: Partial<Pick<ProcessingFile, "selected" | "task" | "referencePolicy" | "targetName">>): ProcessingFile {
  const task = patch.task ?? file.task;
  return { ...file, ...patch, task, outputs: outputNames(patch.targetName ?? file.fileName, task), status: "review_required", note: task === "copy_variant" && (patch.referencePolicy ?? file.referencePolicy) === "preserve_external_reference" ? "Externe Stammreferenz bleibt erhalten; veränderbare Dateien werden kopiert." : "Aufgabe, Ausgaben und Referenzen vor Ausführung prüfen." };
}

export function buildProcessingJournal(projectName: string, sourceFolder: string, targetFolder: string, files: ProcessingFile[], now = new Date()): ProcessingJournal {
  const selected = files.filter(file => file.selected);
  return { format: "konstruktionsprogramm.processing-journal.v1", sourceFolder, targetFolder, projectName: projectName.trim() || "Neue_Variante", files: selected, copyStrategy: selected.some(file => file.referencePolicy === "preserve_external_reference") ? "vault_like_reference_preservation" : "solidworks_style_independent_variant", backupPath: `${targetFolder}/_automation/backup-before-processing`, rollbackManifest: `${targetFolder}/_automation/rollback-manifest.json`, humanReviewRequired: true, status: selected.length > 0 && selected.every(file => file.status !== "blocked") ? "ready_for_approval" : "draft" };
}
