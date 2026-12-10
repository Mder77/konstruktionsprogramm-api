import { describe, expect, it } from "vitest";
import { createClaudeAuditPayload, evaluateCompliance } from "../client/src/lib/complianceAudit";
import { defaultComplianceOrganizationProfile, profileCompletion, profileToEvidence } from "../client/src/lib/complianceSettings";

describe("compliance organization settings", () => {
  it("maps local organization settings to evidence without organization metadata", () => {
    const profile = { ...defaultComplianceOrganizationProfile(), organizationName: "Beispiel Maschinenbau", auditOwner: "IT-Leitung", reviewDue: "2027-01-31", scope: "Produktivsystem" };
    const payload = createClaudeAuditPayload(evaluateCompliance(profileToEvidence(profile), "2026-12-10T00:00:00.000Z"));
    expect(JSON.stringify(payload)).not.toContain("Beispiel Maschinenbau");
    expect(profileToEvidence(profile)).not.toHaveProperty("organizationName");
  });

  it("reports incomplete metadata and unknown evidence", () => {
    const completion = profileCompletion(defaultComplianceOrganizationProfile());
    expect(completion.metadataComplete).toBe(false);
    expect(completion.percent).toBeGreaterThanOrEqual(0);
    expect(completion.percent).toBeLessThan(100);
  });
});
