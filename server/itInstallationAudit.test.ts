import { describe, expect, it } from "vitest";
import { evaluateCompliance } from "../client/src/lib/complianceAudit";
import { defaultComplianceOrganizationProfile, profileToEvidence } from "../client/src/lib/complianceSettings";
import { runItInstallationAudit } from "../client/src/lib/itInstallationAudit";

describe("IT installation audit", () => {
  it("creates reproducible automated checks and manual gates", () => {
    const profile = defaultComplianceOrganizationProfile();
    const audit = evaluateCompliance(profileToEvidence(profile), "2026-12-10T00:00:00.000Z");
    const report = runItInstallationAudit(profile, audit, "2026-12-10T00:00:00.000Z");
    expect(report.format).toBe("konstruktionsprogramm.it-installation-audit.v1");
    expect(report.automatedChecks.map(check => check.id)).toEqual(["INSTALL-UI", "INSTALL-LOCAL-STORAGE", "INSTALL-TRANSFER-POLICY", "INSTALL-DATA-MINIMIZATION", "INSTALL-AUDIT-GENERATION"]);
    expect(report.manualGates.length).toBeGreaterThanOrEqual(4);
    expect(report.automatedChecks.every(check => check.automated)).toBe(true);
  });

  it("fails the automated check for unrestricted transfers", () => {
    const profile = { ...defaultComplianceOrganizationProfile(), externalTransfers: "unrestricted" as const };
    const audit = evaluateCompliance(profileToEvidence(profile), "2026-12-10T00:00:00.000Z");
    const report = runItInstallationAudit(profile, audit, "2026-12-10T00:00:00.000Z");
    expect(report.automatedChecks.find(check => check.id === "INSTALL-TRANSFER-POLICY")?.status).toBe("fail");
    expect(report.overall).toBe("fail");
  });
});
