import type { ComplianceEvidence } from "./complianceAudit";

export type ComplianceOrganizationProfile = {
  format: "konstruktionsprogramm.compliance-organization-profile.v1";
  organizationName: string;
  auditOwner: string;
  reviewDue: string;
  scope: string;
  productVersion: string;
  deployment: ComplianceEvidence["deployment"];
  personalDataProcessed: boolean | "unknown";
  externalTransfers: ComplianceEvidence["externalTransfers"];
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
  cloudProviderEvidence: ComplianceEvidence["cloudProviderEvidence"];
  updatedAt: string;
};

export const COMPLIANCE_PROFILE_STORAGE_KEY = "konstruktionsprogramm.compliance-organization-profile.v1";

export function defaultComplianceOrganizationProfile(): ComplianceOrganizationProfile {
  return {
    format: "konstruktionsprogramm.compliance-organization-profile.v1",
    organizationName: "",
    auditOwner: "",
    reviewDue: "",
    scope: "",
    productVersion: "R1",
    deployment: "local",
    personalDataProcessed: "unknown",
    externalTransfers: "blocked_by_default",
    encryptionAtRest: "unknown",
    encryptionInTransit: "unknown",
    rolesAndLeastPrivilege: "unknown",
    mfa: "unknown",
    immutableAuditLog: "unknown",
    retentionAndDeletion: "unknown",
    backupAndRestoreTest: "unknown",
    incidentResponse: "unknown",
    dependencyInventory: true,
    vulnerabilityManagement: "unknown",
    sbom: "unknown",
    aiModelInventory: true,
    aiHumanOversight: true,
    aiRiskAssessment: "unknown",
    aiLogs: true,
    licenseReview: "unknown",
    cloudProviderEvidence: "not_applicable",
    updatedAt: "",
  };
}

export function loadComplianceOrganizationProfile(): ComplianceOrganizationProfile {
  if (typeof window === "undefined") return defaultComplianceOrganizationProfile();
  try {
    const raw = window.localStorage.getItem(COMPLIANCE_PROFILE_STORAGE_KEY);
    if (!raw) return defaultComplianceOrganizationProfile();
    return { ...defaultComplianceOrganizationProfile(), ...JSON.parse(raw) };
  } catch {
    return defaultComplianceOrganizationProfile();
  }
}

export function saveComplianceOrganizationProfile(profile: ComplianceOrganizationProfile): ComplianceOrganizationProfile {
  const saved = { ...profile, updatedAt: new Date().toISOString() };
  if (typeof window !== "undefined") window.localStorage.setItem(COMPLIANCE_PROFILE_STORAGE_KEY, JSON.stringify(saved));
  return saved;
}

export function profileToEvidence(profile: ComplianceOrganizationProfile): ComplianceEvidence {
  const { organizationName: _organizationName, auditOwner: _auditOwner, reviewDue: _reviewDue, scope: _scope, format: _format, updatedAt: _updatedAt, ...evidence } = profile;
  return evidence;
}

export function profileCompletion(profile: ComplianceOrganizationProfile) {
  const required = [profile.organizationName, profile.auditOwner, profile.reviewDue, profile.scope];
  const evidence: Array<boolean | "unknown"> = [
    profile.personalDataProcessed, profile.encryptionAtRest, profile.encryptionInTransit,
    profile.rolesAndLeastPrivilege, profile.mfa, profile.immutableAuditLog,
    profile.retentionAndDeletion, profile.backupAndRestoreTest, profile.incidentResponse,
    profile.vulnerabilityManagement, profile.sbom, profile.aiRiskAssessment, profile.licenseReview,
  ];
  const knownEvidence = evidence.filter(value => value !== "unknown").length;
  return { metadataComplete: required.every(value => value.trim().length > 0), knownEvidence, evidenceCount: evidence.length, percent: Math.round((knownEvidence / evidence.length) * 100) };
}
