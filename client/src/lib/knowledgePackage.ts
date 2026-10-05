import type { KnowledgeEntry, KnowledgeStore } from "./knowledgeMemory";

export type KnowledgePackage = {
  format: "konstruktionsprogramm.knowledge-package.v1";
  packageId: string;
  packageVersion: number;
  publisher: string;
  createdAt: string;
  targetApplications: Array<"inventor" | "solidworks" | "generic_cad">;
  minimumRuntime: { localAi: true; reviewGate: true };
  entries: KnowledgeEntry[];
  installationPolicy: {
    applyGlobalRulesAfterReview: boolean;
    keepCustomerKnowledgeSeparate: boolean;
    neverUploadCustomerDataByDefault: boolean;
    requireUserConsentForFeedback: boolean;
  };
};

export type FeedbackSubmission = {
  format: "konstruktionsprogramm.knowledge-feedback.v1";
  packageId: string;
  application: "inventor" | "solidworks" | "generic_cad";
  anonymizedEntries: KnowledgeEntry[];
  includedProjectNames: false;
  includedSourceGeometry: false;
  userConsent: true;
};

export function buildKnowledgePackage(input: { packageId: string; publisher: string; entries: KnowledgeEntry[]; targetApplications?: KnowledgePackage["targetApplications"]; now?: Date }): KnowledgePackage {
  return {
    format: "konstruktionsprogramm.knowledge-package.v1",
    packageId: input.packageId,
    packageVersion: 1,
    publisher: input.publisher,
    createdAt: (input.now ?? new Date()).toISOString(),
    targetApplications: input.targetApplications ?? ["generic_cad", "inventor", "solidworks"],
    minimumRuntime: { localAi: true, reviewGate: true },
    entries: input.entries.filter(entry => entry.scope === "global" && entry.status === "approved"),
    installationPolicy: { applyGlobalRulesAfterReview: true, keepCustomerKnowledgeSeparate: true, neverUploadCustomerDataByDefault: true, requireUserConsentForFeedback: true },
  };
}

export function installKnowledgePackage(store: KnowledgeStore, knowledgePackage: KnowledgePackage): KnowledgeStore {
  if (knowledgePackage.format !== "konstruktionsprogramm.knowledge-package.v1") throw new Error("Ungültiges Wissenspaket.");
  if (!knowledgePackage.minimumRuntime.reviewGate) throw new Error("Wissenspaket ohne Freigabegate wird nicht installiert.");
  const entries = knowledgePackage.entries.map(entry => ({ ...entry, scope: "global" as const, projectName: undefined, status: "candidate" as const, reviewedBy: undefined, reviewedAt: undefined }));
  const merged = entries.reduce((result, entry) => ({ ...result, entries: [...result.entries.filter(existing => existing.id !== entry.id), entry] }), store);
  return { ...merged, version: merged.version + 1 };
}

export function buildConsentBasedFeedback(entries: KnowledgeEntry[], packageId: string, application: FeedbackSubmission["application"]): FeedbackSubmission {
  const anonymizedEntries = entries.filter(entry => entry.status === "approved").map(entry => ({ ...entry, projectName: undefined, sourceDialogId: "redacted", sourcePromptHash: "redacted", examples: entry.examples.map(example => example.replace(/\b(?:Projekt|Kunde|Firma|Auftraggeber)\s*[:=]?\s*[^,;.]+/gi, "[redacted]")) }));
  return { format: "konstruktionsprogramm.knowledge-feedback.v1", packageId, application, anonymizedEntries, includedProjectNames: false, includedSourceGeometry: false, userConsent: true };
}

export function knowledgePackageSummary(knowledgePackage: KnowledgePackage) {
  return { packageId: knowledgePackage.packageId, version: knowledgePackage.packageVersion, publisher: knowledgePackage.publisher, rules: knowledgePackage.entries.length, applications: knowledgePackage.targetApplications, requiresReview: knowledgePackage.installationPolicy.applyGlobalRulesAfterReview };
}
