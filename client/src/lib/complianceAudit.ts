export type ComplianceStatus = "pass" | "fail" | "partial" | "unknown";
export type ComplianceSeverity = "low" | "medium" | "high" | "critical";

export type ComplianceEvidence = {
  productVersion: string;
  deployment: "local" | "company_server" | "cloud";
  personalDataProcessed: boolean | "unknown";
  externalTransfers: "blocked_by_default" | "approved_only" | "unrestricted" | "unknown";
  encryptionAtRest: boolean | "unknown";
  encryptionInTransit: boolean | "unknown";
  rolesAndLeastPrivilege: boolean | "unknown";
  mfa: boolean | "unknown";
  immutableAuditLog: boolean | "unknown";
  retentionAndDeletion: boolean | "unknown";
  backupAndRestoreTest: boolean | "unknown";
  incidentResponse: boolean | "unknown";
  dependencyInventory: boolean | "unknown";
  vulnerabilityManagement: boolean | "unknown";
  sbom: boolean | "unknown";
  aiModelInventory: boolean | "unknown";
  aiHumanOversight: boolean | "unknown";
  aiRiskAssessment: boolean | "unknown";
  aiLogs: boolean | "unknown";
  licenseReview: boolean | "unknown";
  cloudProviderEvidence: "not_applicable" | "c5_report" | "contractual_only" | "unknown";
};

export type ComplianceControl = {
  id: string;
  source: string;
  title: string;
  severity: ComplianceSeverity;
  status: ComplianceStatus;
  evidence: string;
  recommendation: string;
};

export type ComplianceAudit = {
  format: "konstruktionsprogramm.compliance-audit.v1";
  generatedAt: string;
  productVersion: string;
  deployment: ComplianceEvidence["deployment"];
  overall: ComplianceStatus;
  controls: ComplianceControl[];
  limitations: string[];
};

function status(value: boolean | "unknown"): ComplianceStatus {
  return value === true ? "pass" : value === false ? "fail" : "unknown";
}

function externalStatus(value: ComplianceEvidence["externalTransfers"]): ComplianceStatus {
  if (value === "blocked_by_default" || value === "approved_only") return "pass";
  if (value === "unrestricted") return "fail";
  return "unknown";
}

function cloudStatus(value: ComplianceEvidence["cloudProviderEvidence"]): ComplianceStatus {
  if (value === "not_applicable" || value === "c5_report") return "pass";
  if (value === "contractual_only") return "partial";
  return "unknown";
}

export function evaluateCompliance(evidence: ComplianceEvidence, generatedAt = new Date().toISOString()): ComplianceAudit {
  const controls: ComplianceControl[] = [
    { id: "GDPR-ART-5-24-25", source: "GDPR Art. 5, 24, 25", title: "Datenschutzgrundsätze, Verantwortlichkeit und Privacy by Design", severity: "high", status: status(evidence.personalDataProcessed === false ? true : evidence.externalTransfers !== "unrestricted" ? "unknown" : false), evidence: `personalDataProcessed=${evidence.personalDataProcessed}; externalTransfers=${evidence.externalTransfers}`, recommendation: "Verarbeitungstätigkeiten, Zweck, Rechtsgrundlage, Löschfristen und technische Maßnahmen dokumentieren." },
    { id: "GDPR-ART-32", source: "GDPR Art. 32", title: "Sicherheit der Verarbeitung", severity: "critical", status: evidence.encryptionAtRest === true && evidence.encryptionInTransit === true ? "pass" : evidence.encryptionAtRest === false || evidence.encryptionInTransit === false ? "fail" : "unknown", evidence: `atRest=${evidence.encryptionAtRest}; inTransit=${evidence.encryptionInTransit}`, recommendation: "Verschlüsselung, Schlüsselverwaltung, Zugriffsschutz und regelmäßige Wirksamkeitsprüfung nachweisen." },
    { id: "GDPR-ART-30-33-35", source: "GDPR Art. 30, 33, 35", title: "Verzeichnis, Vorfälle und Datenschutz-Folgenabschätzung", severity: "high", status: evidence.immutableAuditLog === true && evidence.incidentResponse === true ? "pass" : evidence.immutableAuditLog === false || evidence.incidentResponse === false ? "fail" : "unknown", evidence: `auditLog=${evidence.immutableAuditLog}; incidentResponse=${evidence.incidentResponse}`, recommendation: "Verarbeitungsverzeichnis, Meldeprozess, DPIA-Entscheidung und Beweissicherung ablegen." },
    { id: "BDSG-26-38", source: "BDSG §§ 26, 38", title: "Beschäftigtendaten und Datenschutzorganisation", severity: "medium", status: evidence.personalDataProcessed === false ? "pass" : "unknown", evidence: `personalDataProcessed=${evidence.personalDataProcessed}`, recommendation: "Bei Beschäftigtendaten Zweckbindung, Zugriffstrennung und die Zuständigkeit des Datenschutzbeauftragten prüfen." },
    { id: "AI-ACT-ART-4-9-15", source: "EU AI Act Art. 4, 9–15", title: "KI-Kompetenz, Risikomanagement, Logs und menschliche Aufsicht", severity: "high", status: evidence.aiModelInventory === true && evidence.aiHumanOversight === true && evidence.aiRiskAssessment === true && evidence.aiLogs === true ? "pass" : evidence.aiHumanOversight === false || evidence.aiRiskAssessment === false ? "fail" : "partial", evidence: `inventory=${evidence.aiModelInventory}; oversight=${evidence.aiHumanOversight}; risk=${evidence.aiRiskAssessment}; logs=${evidence.aiLogs}`, recommendation: "Modelle inventarisieren, Zweck und Risikoklasse bewerten, Eingaben/Ausgaben protokollieren und menschliche Freigaben erzwingen." },
    { id: "BSIG-30", source: "BSIG § 30", title: "Risikomanagement und Nachweis für NIS2-betroffene Einrichtungen", severity: "critical", status: evidence.incidentResponse === true && evidence.backupAndRestoreTest === true && evidence.vulnerabilityManagement === true ? "pass" : "partial", evidence: `incident=${evidence.incidentResponse}; restore=${evidence.backupAndRestoreTest}; vulnerabilities=${evidence.vulnerabilityManagement}`, recommendation: "Anwendbarkeit prüfen und Risikoanalyse, Vorfallmanagement, Wiederanlauf, Lieferkette, Schwachstellenmanagement und Schulungen nachweisen." },
    { id: "BSI-ITG", source: "BSI IT-Grundschutz", title: "Systematisches Informationssicherheits-Management", severity: "high", status: evidence.rolesAndLeastPrivilege === true && evidence.immutableAuditLog === true && evidence.backupAndRestoreTest === true ? "pass" : "partial", evidence: `roles=${evidence.rolesAndLeastPrivilege}; audit=${evidence.immutableAuditLog}; restore=${evidence.backupAndRestoreTest}`, recommendation: "Schutzbedarf, Zielobjekte, Verantwortliche, Maßnahmen und Wirksamkeitsnachweise in einem IT-Grundschutz-kompatiblen Regelwerk führen." },
    { id: "ISO-27001", source: "ISO/IEC 27001:2022", title: "ISMS-Risikoprozess und kontinuierliche Verbesserung", severity: "medium", status: evidence.rolesAndLeastPrivilege === true && evidence.incidentResponse === true && evidence.vulnerabilityManagement === true ? "pass" : "partial", evidence: `roles=${evidence.rolesAndLeastPrivilege}; incident=${evidence.incidentResponse}; vulnerabilities=${evidence.vulnerabilityManagement}`, recommendation: "ISO/IEC 27001 nur als Organisations- und Auditstandard verwenden; Zertifizierung ist ein separater Organisationsprozess." },
    { id: "BSI-C5", source: "BSI C5:2026", title: "Cloud-Dienstleister und geteilte Verantwortlichkeit", severity: "high", status: evidence.deployment === "cloud" ? cloudStatus(evidence.cloudProviderEvidence) : "pass", evidence: `deployment=${evidence.deployment}; providerEvidence=${evidence.cloudProviderEvidence}`, recommendation: "Bei Cloudbetrieb C5-Bericht, Vertrag, Unterauftragnehmer, Datenstandorte und eigene Restrisikoentscheidung dokumentieren." },
    { id: "CRA-ART-13-14", source: "Cyber Resilience Act Art. 13, 14", title: "Produktsicherheit und Schwachstellenmeldungen", severity: "high", status: evidence.dependencyInventory === true && evidence.vulnerabilityManagement === true ? "pass" : "partial", evidence: `dependencies=${evidence.dependencyInventory}; vulnerabilities=${evidence.vulnerabilityManagement}`, recommendation: "Bei Vermarktung als Produkt mit digitalen Elementen Secure-by-Design, Schwachstellenprozess, Supportzeitraum und Meldeweg prüfen." },
    { id: "SUPPLY-CHAIN", source: "BSIG § 30 / OWASP ASVS / OpenSSF", title: "Abhängigkeiten, SBOM, Lizenzen und sichere Lieferkette", severity: "high", status: evidence.dependencyInventory === true && evidence.sbom === true && evidence.licenseReview === true ? "pass" : "partial", evidence: `inventory=${evidence.dependencyInventory}; sbom=${evidence.sbom}; licenses=${evidence.licenseReview}`, recommendation: "Lockfiles, SBOM, Lizenzbericht, Schwachstellenbericht und Freigabeentscheidung als Artefakte ablegen." },
    { id: "ACCESS-CONTROL", source: "GDPR Art. 32 / BSI / ISO 27001", title: "Rollen, Least Privilege und starke Anmeldung", severity: "high", status: evidence.rolesAndLeastPrivilege === true && evidence.mfa === true ? "pass" : evidence.rolesAndLeastPrivilege === false || evidence.mfa === false ? "fail" : "partial", evidence: `roles=${evidence.rolesAndLeastPrivilege}; mfa=${evidence.mfa}`, recommendation: "Rollenmatrix, MFA, Session- und Rechteprüfungen sowie regelmäßige Rezertifizierung nachweisen." },
  ];
  const failing = controls.filter(control => control.status === "fail").length;
  const unknown = controls.filter(control => control.status === "unknown" || control.status === "partial").length;
  return { format: "konstruktionsprogramm.compliance-audit.v1", generatedAt, productVersion: evidence.productVersion, deployment: evidence.deployment, overall: failing > 0 ? "fail" : unknown > 0 ? "partial" : "pass", controls, limitations: ["Automatische Prüfung ist ein Nachweis- und Vorprüfwerkzeug, keine Rechtsberatung und keine Zertifizierung.", "Unternehmensrichtlinien, Datenklassifizierung, Verträge und tatsächliche Windows-/Serverkonfiguration müssen durch die zuständige IT-, Datenschutz- und Sicherheitsfunktion bestätigt werden."] };
}

export function defaultPrototypeEvidence(): ComplianceEvidence {
  return { productVersion: "R1", deployment: "local", personalDataProcessed: "unknown", externalTransfers: "blocked_by_default", encryptionAtRest: "unknown", encryptionInTransit: "unknown", rolesAndLeastPrivilege: "unknown", mfa: "unknown", immutableAuditLog: "unknown", retentionAndDeletion: "unknown", backupAndRestoreTest: "unknown", incidentResponse: "unknown", dependencyInventory: true, vulnerabilityManagement: "unknown", sbom: "unknown", aiModelInventory: true, aiHumanOversight: true, aiRiskAssessment: true, aiLogs: true, licenseReview: "unknown", cloudProviderEvidence: "not_applicable" };
}

export function createClaudeAuditPayload(audit: ComplianceAudit) {
  return { format: "konstruktionsprogramm.claude-audit-payload.v1", purpose: "independent_compliance_precheck", instructions: ["Prüfe nur die gelieferten Kontrollen und Nachweise.", "Erfinde keine Tatsachen und markiere fehlende Belege als unknown.", "Trenne Rechtsanforderung, technische Kontrolle, Empfehlung und offene Frage.", "Gib keine Zertifizierung oder Rechtsberatung aus.", "Verwende keine Projektgeometrie, Kundendaten oder vertraulichen Dateien."], audit, requestedOutput: { findings: [{ controlId: "string", status: "pass|fail|partial|unknown", severity: "low|medium|high|critical", rationale: "string", evidenceGaps: ["string"], recommendedAction: "string" }], overall: "pass|fail|partial|unknown", humanReviewRequired: true } };
}

export function createFinalComplianceReport(audit: ComplianceAudit, organization: { organizationName: string; auditOwner: string; reviewDue: string; scope: string }, claudeReview?: unknown) {
  return {
    format: "konstruktionsprogramm.compliance-final-report.v1",
    generatedAt: new Date().toISOString(),
    organization,
    localAudit: audit,
    claudePrecheck: claudeReview ?? null,
    finalization: { status: claudeReview ? "ready_for_human_review" : "awaiting_claude_precheck", certification: false, legalAdvice: false, humanApprovalRequired: true },
  };
}
