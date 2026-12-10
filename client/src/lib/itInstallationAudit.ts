import type { ComplianceAudit } from "./complianceAudit";
import { createClaudeAuditPayload } from "./complianceAudit";
import type { ComplianceOrganizationProfile } from "./complianceSettings";

export type InstallationCheckStatus = "pass" | "fail" | "unknown";
export type InstallationCheck = { id: string; title: string; status: InstallationCheckStatus; automated: true; evidence: string; recommendation: string };
export type ManualGate = { id: string; title: string; status: "required"; reason: string };
export type ItInstallationAudit = { format: "konstruktionsprogramm.it-installation-audit.v1"; generatedAt: string; organization: string; environment: { origin: string; userAgent: string; storageAvailable: boolean }; overall: "pass" | "partial" | "fail"; automatedChecks: InstallationCheck[]; manualGates: ManualGate[]; complianceAudit: ComplianceAudit };

function canUseLocalStorage() {
  try { const key = "konstruktionsprogramm.it-audit-probe"; window.localStorage.setItem(key, "ok"); window.localStorage.removeItem(key); return true; } catch { return false; }
}

export function runItInstallationAudit(profile: ComplianceOrganizationProfile, complianceAudit: ComplianceAudit, generatedAt = new Date().toISOString()): ItInstallationAudit {
  const storageAvailable = typeof window !== "undefined" && canUseLocalStorage();
  const payload = createClaudeAuditPayload(complianceAudit);
  const payloadText = JSON.stringify(payload);
  const checks: InstallationCheck[] = [
    { id: "INSTALL-UI", title: "Programmoberfläche erreichbar", status: "pass", automated: true, evidence: "Die Prüfroutine läuft in der geladenen Anwendung.", recommendation: "Keine Maßnahme erforderlich." },
    { id: "INSTALL-LOCAL-STORAGE", title: "Lokaler Arbeitsbereich verfügbar", status: storageAvailable ? "pass" : "fail", automated: true, evidence: storageAvailable ? "localStorage-Schreib-/Leseprobe erfolgreich." : "Lokaler Speicher konnte nicht verwendet werden.", recommendation: "Browser-/Arbeitsbereichspeicher freigeben oder den Windows-Vault prüfen." },
    { id: "INSTALL-TRANSFER-POLICY", title: "Externe Übertragung standardmäßig begrenzt", status: profile.externalTransfers === "blocked_by_default" || profile.externalTransfers === "approved_only" ? "pass" : profile.externalTransfers === "unrestricted" ? "fail" : "unknown", automated: true, evidence: `externalTransfers=${profile.externalTransfers}`, recommendation: "Externe Übertragung auf blockiert oder nur nach sichtbarer Freigabe setzen." },
    { id: "INSTALL-DATA-MINIMIZATION", title: "Claude-Payload ohne Unternehmens- und Projektdaten", status: !payloadText.includes(profile.organizationName) && !payloadText.includes("CAD-Geometrie") ? "pass" : "fail", automated: true, evidence: "Payload wurde lokal erzeugt und auf bekannte vertrauliche Inhalte geprüft.", recommendation: "Exportvertrag und Datenminimierung prüfen, bevor eine Übertragung freigegeben wird." },
    { id: "INSTALL-AUDIT-GENERATION", title: "Auditbericht reproduzierbar erzeugbar", status: complianceAudit.controls.length > 0 ? "pass" : "fail", automated: true, evidence: `${complianceAudit.controls.length} versionierte Kontrollen erzeugt.`, recommendation: "Kontrollkatalog und Versionsstand dokumentieren." },
  ];
  const manualGates: ManualGate[] = [
    { id: "MANUAL-IDENTITY", title: "Authentifizierung, Rollen und MFA", status: "required", reason: "Die Prüfinstallation kann die organisatorische Identität und produktive Rollenfreigabe nicht allein beweisen." },
    { id: "MANUAL-WINDOWS-AGENT", title: "Windows-Agent, Netzwerkblockade und Manifestvollzug", status: "required", reason: "Dafür ist ein dokumentierter Windows-PC-Test mit Installer und freigegebenem Manifest erforderlich." },
    { id: "MANUAL-CRYPTO", title: "Verschlüsselung, Backup und Wiederherstellung", status: "required", reason: "Technische Konfiguration und Wiederherstellungstest müssen durch die IT verifiziert werden." },
    { id: "MANUAL-LEGAL", title: "Rechtsanwendbarkeit und menschliche Freigabe", status: "required", reason: "Unternehmens-IT, Datenschutz, Informationssicherheit und gegebenenfalls Geschäftsleitung müssen abschließend freigeben." },
  ];
  const failed = checks.some(check => check.status === "fail");
  const open = checks.some(check => check.status === "unknown") || manualGates.length > 0;
  return { format: "konstruktionsprogramm.it-installation-audit.v1", generatedAt, organization: profile.organizationName, environment: { origin: typeof window === "undefined" ? "unknown" : window.location.origin, userAgent: typeof navigator === "undefined" ? "unknown" : navigator.userAgent, storageAvailable }, overall: failed ? "fail" : open ? "partial" : "pass", automatedChecks: checks, manualGates, complianceAudit };
}
