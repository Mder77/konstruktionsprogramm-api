export type InstallerComponent = "ollama" | "qwen_model" | "whisper" | "gpu" | "memory" | "inventor" | "three_ds_max";
export type InstallerAction = "install" | "update" | "configure" | "continue" | "block";
export type InstallerDetection = { component: InstallerComponent; installed: boolean; reachable?: boolean; currentVersion?: string; requiredVersion?: string; modelPresent?: boolean; meetsMinimum?: boolean; detail?: string };
export type InstallerStep = { component: InstallerComponent; action: InstallerAction; title: string; userMessage: string; internalTask: string; requiresUserConfirmation: boolean };

export function planInstallerSteps(detections: InstallerDetection[]): InstallerStep[] {
  const steps: InstallerStep[] = [];
  for (const item of detections) {
    if (item.component === "ollama") {
      if (!item.installed) steps.push({ component: item.component, action: "install", title: "Lokale KI-Laufzeit installieren", userMessage: "Ollama fehlt und wird automatisch eingerichtet.", internalTask: "Installiere Ollama im Hintergrund und prüfe danach die lokale Erreichbarkeit.", requiresUserConfirmation: true });
      else if (item.requiredVersion && item.currentVersion && compareVersions(item.currentVersion, item.requiredVersion) < 0) steps.push({ component: item.component, action: "update", title: "Lokale KI-Laufzeit aktualisieren", userMessage: `Ollama ${item.currentVersion} ist älter als erforderlich und wird aktualisiert.`, internalTask: "Führe das signierte/offizielle Update aus und validiere die Version.", requiresUserConfirmation: true });
      else if (item.reachable === false) steps.push({ component: item.component, action: "configure", title: "Lokale KI-Verbindung konfigurieren", userMessage: "Ollama ist installiert, aber noch nicht erreichbar. Die Verbindung wird automatisch eingerichtet.", internalTask: "Konfiguriere den lokalen Dienst und prüfe die erlaubten lokalen Ursprünge.", requiresUserConfirmation: true });
      else steps.push({ component: item.component, action: "continue", title: "Ollama erkannt", userMessage: "Ollama ist vorhanden und erreichbar.", internalTask: "Version und lokale API erneut prüfen.", requiresUserConfirmation: false });
    } else if (item.component === "qwen_model") {
      if (!item.modelPresent) steps.push({ component: item.component, action: "install", title: "Erforderliches Modell einrichten", userMessage: "Das benötigte lokale Modell fehlt und wird geladen.", internalTask: "Lade nur das freigegebene Modell in den lokalen Ollama-Speicher.", requiresUserConfirmation: true });
      else steps.push({ component: item.component, action: "continue", title: "Modell erkannt", userMessage: "Das erforderliche Modell ist vorhanden.", internalTask: "Modellname und Fähigkeiten prüfen.", requiresUserConfirmation: false });
    } else if (item.component === "whisper") {
      if (!item.installed) steps.push({ component: item.component, action: "install", title: "Lokale Spracheingabe einrichten", userMessage: "Whisper fehlt und wird als lokale Komponente eingerichtet.", internalTask: "Installiere oder registriere Whisper lokal und prüfe die deutsche Transkription.", requiresUserConfirmation: true });
      else if (item.reachable === false) steps.push({ component: item.component, action: "configure", title: "Whisper verbinden", userMessage: "Whisper ist vorhanden, aber noch nicht erreichbar. Die lokale Verbindung wird eingerichtet.", internalTask: "Konfiguriere den lokalen Whisper-Endpunkt ohne Cloud-Upload.", requiresUserConfirmation: true });
      else steps.push({ component: item.component, action: "continue", title: "Whisper erkannt", userMessage: "Die lokale Spracheingabe ist bereit.", internalTask: "Whisper-Sprache und Format prüfen.", requiresUserConfirmation: false });
    } else if (item.component === "gpu" || item.component === "memory") {
      if (item.meetsMinimum === false) steps.push({ component: item.component, action: "block", title: "Hardwareprüfung", userMessage: `${item.detail ?? "Die Hardware erfüllt die Mindestanforderungen nicht."} Der Installationsdialog wird nicht mit einer ungeeigneten Konfiguration fortgesetzt.`, internalTask: "Speichere Diagnosebericht und biete eine verständliche Handlungsempfehlung.", requiresUserConfirmation: false });
      else steps.push({ component: item.component, action: "continue", title: "Hardware erkannt", userMessage: item.detail ?? "Die Mindestanforderungen sind erfüllt.", internalTask: "Speichere GPU-/RAM-Diagnose lokal im Installationsprotokoll.", requiresUserConfirmation: false });
    } else {
      if (!item.installed) steps.push({ component: item.component, action: "continue", title: `${item.component} nicht gefunden`, userMessage: `${item.component} ist nicht installiert. Die Anwendung bleibt installierbar; die betreffende Übergabe bleibt deaktiviert.`, internalTask: "Markiere die CAD-Integration als nicht verfügbar und zeige eine verständliche Option.", requiresUserConfirmation: false });
      else steps.push({ component: item.component, action: "continue", title: `${item.component} erkannt`, userMessage: `${item.component} wurde erkannt.`, internalTask: "Version und lokale Integrationsfähigkeit prüfen.", requiresUserConfirmation: false });
    }
  }
  return steps;
}

export function canStartApplication(steps: InstallerStep[]) { return !steps.some(step => step.action === "block" || (step.action === "install" && step.component === "ollama")); }
function compareVersions(current: string, required: string) { const left = current.split(".").map(Number); const right = required.split(".").map(Number); for (let index = 0; index < Math.max(left.length, right.length); index += 1) { const difference = (left[index] || 0) - (right[index] || 0); if (difference !== 0) return difference; } return 0; }
