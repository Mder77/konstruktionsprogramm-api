export type InventorField = "projectName" | "applicationCase" | "mainAssembly" | "skeletonModules" | "dimensions" | "materials" | "loadCases" | "manufacturing" | "drawingStandard" | "fileNumberRule" | "drawingNumberRule" | "templatePaths";
export type InventorAnswers = Partial<Record<InventorField, string>>;
export type InventorQuestion = { field: InventorField; question: string; why: string; required: boolean; suggestions: string[] };
export type InventorDialogueResult = { normalizedAnswers: InventorAnswers; questions: InventorQuestion[]; completeness: number; readyForManifest: boolean; summary: string[] };
const dialogueKey = (projectId: string) => `konstruktionsprogramm.inventorDialogue.${projectId}`;
const templateKey = "konstruktionsprogramm.inventorDialogue.template";
export function loadInventorDialogue(projectId?: string): InventorAnswers {
  if (typeof localStorage === "undefined") return {};
  try {
    const key = projectId ? dialogueKey(projectId) : templateKey;
    return JSON.parse(localStorage.getItem(key) || "{}") as InventorAnswers;
  } catch { return {}; }
}
export function saveInventorDialogue(answers: InventorAnswers, projectId?: string, saveAsTemplate = false): void {
  if (typeof localStorage === "undefined") return;
  const serialized = JSON.stringify(answers);
  if (projectId) localStorage.setItem(dialogueKey(projectId), serialized);
  if (saveAsTemplate || !projectId) localStorage.setItem(templateKey, serialized);
}
const questionBank: InventorQuestion[] = [
 { field: "projectName", question: "Wie soll das Inventor-Projekt heißen?", why: "Der Name wird für Projektdatei und Projektordner verwendet.", required: true, suggestions: ["Fahrzeug_Vorauslegung", "Container_Produktvision"] },
 { field: "applicationCase", question: "Was soll konstruiert werden und wofür wird es eingesetzt?", why: "Der Zweck beeinflusst Lastfälle, Werkstoffe und Fertigungsweg.", required: true, suggestions: ["Landwirtschaftliches Fahrzeug mit Vierradlenkung", "20-Fuß-Container mit Technikraum"] },
 { field: "mainAssembly", question: "Wie heißt die Hauptbaugruppe und welche Unterbaugruppen gibt es?", why: "Daraus wird die Skeleton- und Baugruppenstruktur aufgebaut.", required: true, suggestions: ["Hauptbaugruppe mit Rahmen, Lenkung und Antrieb"] },
 { field: "skeletonModules", question: "Welche Bereiche benötigen eigene Skeletons?", why: "Damit räumliche Abhängigkeiten und UCS-Systeme vorbereitet werden.", required: true, suggestions: ["Hauptbaugruppe, Rahmen, Lenkung, Serverraum"] },
 { field: "dimensions", question: "Welche Hauptmaße, Abstände und Koordinaten sind bekannt?", why: "Ohne Maße kann kein sinnvoller räumlicher Startplan entstehen.", required: true, suggestions: ["Länge, Breite, Höhe, Radstand, Spurweite in mm"] },
 { field: "materials", question: "Welche Werkstoffe sind gewünscht oder zulässig?", why: "Werkstoffe beeinflussen Modellparameter, Zeichnungen und Fertigung.", required: false, suggestions: ["S355J2+N für Rahmen, C45E für Wellen"] },
 { field: "loadCases", question: "Welche Lastfälle und Betriebsbedingungen gelten?", why: "Die KI benötigt sie für Vorauslegung und Prüfhinweise.", required: true, suggestions: ["statisch, Bremsen, Kurvenfahrt, Stoß, Ermüdung"] },
 { field: "manufacturing", question: "Welche Fertigungsarten sind vorgesehen?", why: "Daraus entstehen Zeichnungs- und Arbeitsvorbereitungsvorschläge.", required: true, suggestions: ["Laser, Drehen, Bohren, Schweißen, Einkauf"] },
 { field: "drawingStandard", question: "Welche Zeichnungsnorm, Vorlagen und Schriftfelder sollen verwendet werden?", why: "IDW/PDF-Ausgaben müssen kundengerecht aufgebaut werden.", required: false, suggestions: ["Kundenvorlage, ISO, eigene IDW-Vorlage"] },
 { field: "fileNumberRule", question: "Welche Nummernregel gilt für Dateien und Bauteile?", why: "Dateinamen werden getrennt von Zeichnungsnummern erzeugt.", required: true, suggestions: ["AP-0537 fortlaufend"] },
 { field: "drawingNumberRule", question: "Welche separate Regel gilt für Zeichnungsnummern?", why: "Zeichnungsnummern folgen einem eigenen Kunden-Nummernkreis.", required: true, suggestions: ["KD-Z-00900 fortlaufend"] },
 { field: "templatePaths", question: "Wo liegen Inventor-Projektdatei, Templates und Bibliotheken?", why: "Der lokale CAD-Dienst muss die richtigen Vorlagen öffnen.", required: false, suggestions: ["Lokalen Projektpfad später automatisch erkennen"] }
];
export function analyzeInventorDialogue(answers: InventorAnswers): InventorDialogueResult { const missing = questionBank.filter(item => item.required && !answers[item.field]?.trim()); const presentRequired = questionBank.filter(item => item.required && answers[item.field]?.trim()).length; const requiredCount = questionBank.filter(item => item.required).length; const completeness = Math.round((presentRequired / requiredCount) * 100); const normalizedAnswers: InventorAnswers = Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, value?.trim()])) as InventorAnswers; return { normalizedAnswers, questions: missing, completeness, readyForManifest: missing.length === 0, summary: [`Pflichtdaten vollständig: ${completeness} %`, `Offene Pflichtfragen: ${missing.length}`, missing.length === 0 ? "Inventor-Übergabemanifest kann erzeugt werden." : "Noch kein Inventor-Manifest erzeugen; zuerst Rückfragen beantworten."] }; }
export function buildInventorDialogueManifest(answers: InventorAnswers) { const result = analyzeInventorDialogue(answers); if (!result.readyForManifest) return { status: "incomplete" as const, result }; const projectName = result.normalizedAnswers.projectName || "Konstruktionsprojekt"; const modules = (result.normalizedAnswers.skeletonModules || "").split(/[,;\n]+/).map(value => value.trim()).filter(Boolean).map(value => ({ name: value, suggestedFileName: `${value.replace(/[^a-zA-Z0-9ÄÖÜäöüß -]/g, "").trim().replace(/\s+/g, "_") || "Modul"}.ipt` })); return { status: "ready" as const, result, manifest: { format: "konstruktionsprogramm.inventor-dialogue-manifest.v1", projectName, applicationCase: result.normalizedAnswers.applicationCase, mainAssembly: result.normalizedAnswers.mainAssembly, mainSkeleton: `${projectName.replace(/[^a-zA-Z0-9ÄÖÜäöüß -]/g, "").trim().replace(/\s+/g, "_") || "Konstruktionsprojekt"}_Skeleton.ipt`, modules, skeletonModules: result.normalizedAnswers.skeletonModules, dimensions: result.normalizedAnswers.dimensions, materials: result.normalizedAnswers.materials ?? "Werkstoffvorschlag durch KI, manuell zu bestätigen", loadCases: result.normalizedAnswers.loadCases, manufacturing: result.normalizedAnswers.manufacturing, drawingStandard: result.normalizedAnswers.drawingStandard ?? "Kundenvorlage noch festlegen", fileNumberRule: result.normalizedAnswers.fileNumberRule, drawingNumberRule: result.normalizedAnswers.drawingNumberRule, templatePaths: result.normalizedAnswers.templatePaths ?? "Lokale CAD-Erkennung verwenden", status: "review_required" as const } }; }
export function addSemanticFileNames<T extends Record<string, unknown>>(manifest: T, fileNames: string[]) { return { ...manifest, semanticFileNames: fileNames, namingStatus: "review_required" as const, namingRule: "eindeutige Nummer_Zweck_Merkmal1_Merkmal2.Endung" }; }
export { questionBank };
