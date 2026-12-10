import { describe, expect, it } from "vitest";
import { createClaudeAuditPayload, defaultPrototypeEvidence, evaluateCompliance } from "../client/src/lib/complianceAudit";

describe("compliance audit", () => {
  it("marks missing prototype evidence as partial or unknown", () => {
    const audit = evaluateCompliance(defaultPrototypeEvidence(), "2026-12-10T00:00:00.000Z");
    expect(audit.format).toBe("konstruktionsprogramm.compliance-audit.v1");
    expect(audit.overall).toBe("partial");
    expect(audit.controls.some(control => control.status === "unknown")).toBe(true);
  });

  it("fails an unrestricted external transfer and missing human oversight", () => {
    const evidence = { ...defaultPrototypeEvidence(), externalTransfers: "unrestricted" as const, aiHumanOversight: false as const };
    const audit = evaluateCompliance(evidence, "2026-12-10T00:00:00.000Z");
    expect(audit.controls.find(control => control.id === "GDPR-ART-5-24-25")?.status).toBe("fail");
    expect(audit.controls.find(control => control.id === "AI-ACT-ART-4-9-15")?.status).toBe("fail");
    expect(audit.overall).toBe("fail");
  });

  it("creates a Claude payload without project content", () => {
    const payload = createClaudeAuditPayload(evaluateCompliance(defaultPrototypeEvidence(), "2026-12-10T00:00:00.000Z"));
    expect(payload.format).toBe("konstruktionsprogramm.claude-audit-payload.v1");
    expect(payload.instructions).toContain("Erfinde keine Tatsachen und markiere fehlende Belege als unknown.");
    expect(JSON.stringify(payload)).not.toContain("CAD-Geometrie");
  });
});
