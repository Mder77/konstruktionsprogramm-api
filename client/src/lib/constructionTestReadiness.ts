export type ConstructionTestReadiness = "planning_only" | "pc_smoke_test_ready" | "complex_part_test_ready" | "blocked";
export type ConstructionTestEvidence = { localRuntimeDetected: boolean; inventorVersionDetected: boolean; workspaceCreated: boolean; handoffManifestPrepared: boolean; humanApprovalRecorded: boolean; backupVerified: boolean; sampleProjectAvailable: boolean; unresolvedBlockingFindings: number };
export type ConstructionTestReadinessReport = { status: ConstructionTestReadiness; canRunInventor: boolean; canRunComplexPartTest: boolean; blockingReasons: string[]; nextActions: string[] };

export function evaluateConstructionTestReadiness(evidence: ConstructionTestEvidence): ConstructionTestReadinessReport {
  const blockingReasons: string[] = [];
  if (!evidence.localRuntimeDetected) blockingReasons.push("Lokale CAD-Laufzeit auf dem Windows-PC wurde noch nicht erkannt.");
  if (!evidence.inventorVersionDetected) blockingReasons.push("Inventor-Version und ausführbare Datei wurden noch nicht nachgewiesen.");
  if (!evidence.workspaceCreated) blockingReasons.push("Projektarbeitsbereich und Sicherungspfad wurden noch nicht auf dem Ziel-PC erzeugt.");
  if (!evidence.handoffManifestPrepared) blockingReasons.push("Inventor-Übergabemanifest ist noch nicht vorbereitet.");
  if (!evidence.humanApprovalRecorded) blockingReasons.push("Menschliche Freigabe für den kontrollierten CAD-Test fehlt.");
  if (!evidence.backupVerified) blockingReasons.push("Backup und Rollback wurden noch nicht nachgewiesen.");
  if (!evidence.sampleProjectAvailable) blockingReasons.push("Kein freigegebenes synthetisches Testprojekt liegt vor.");
  if (evidence.unresolvedBlockingFindings > 0) blockingReasons.push(`${evidence.unresolvedBlockingFindings} blockierende Prüfbefunde sind offen.`);
  const canRunInventor = blockingReasons.length === 0;
  const complexPartRequirements = evidence.localRuntimeDetected && evidence.inventorVersionDetected && evidence.workspaceCreated && evidence.handoffManifestPrepared && evidence.humanApprovalRecorded && evidence.backupVerified && evidence.sampleProjectAvailable && evidence.unresolvedBlockingFindings === 0;
  return { status: complexPartRequirements ? "complex_part_test_ready" : canRunInventor ? "pc_smoke_test_ready" : evidence.handoffManifestPrepared ? "planning_only" : "blocked", canRunInventor, canRunComplexPartTest: complexPartRequirements, blockingReasons, nextActions: complexPartRequirements ? ["Kontrollierten Bauteiltest am Windows-PC starten", "Inventor-Log und erzeugte IPT-Datei prüfen", "Ergebnis als bestanden oder Nacharbeit im Testjournal dokumentieren"] : ["Windows-PC mit Inventor bereitstellen", "Runtime-, Workspace- und Backup-Nachweis durchführen", "Danach zuerst Smoke-Test und anschließend komplexes Bauteil ausführen"] };
}
