import { describe, expect, it } from "vitest";
import { buildKnowledgePackage, buildConsentBasedFeedback, installKnowledgePackage, sealKnowledgePackage, verifyKnowledgePackageIntegrity } from "./knowledgePackage";
import { createKnowledgeCandidate, DEFAULT_KNOWLEDGE_STORE, reviewKnowledgeEntry, upsertKnowledgeEntry } from "./knowledgeMemory";

describe("knowledge packages", () => {
  it("creates a publisher package only from approved global rules", () => {
    const candidate = createKnowledgeCandidate({ dialogId: "d1", prompt: "general", kind: "behavior_rule", title: "General", rule: "Skeleton zuerst", rationale: "Struktur" });
    const store = reviewKnowledgeEntry(upsertKnowledgeEntry(DEFAULT_KNOWLEDGE_STORE, candidate), candidate.id, "approve");
    const pkg = buildKnowledgePackage({ packageId: "core-cad-1", publisher: "Konstruktionsprogramm", entries: store.entries });
    expect(pkg.entries).toHaveLength(1);
    expect(pkg.installationPolicy.keepCustomerKnowledgeSeparate).toBe(true);
  });

  it("installs vendor knowledge as review candidates, never directly as active rules", () => {
    const candidate = createKnowledgeCandidate({ dialogId: "d2", prompt: "general", kind: "construction_principle", title: "Rule", rule: "Prüfen", rationale: "Sicherheit" });
    const pkg = buildKnowledgePackage({ packageId: "core-cad-1", publisher: "Konstruktionsprogramm", entries: [{ ...candidate, scope: "global", status: "approved" }] });
    const installed = installKnowledgePackage(DEFAULT_KNOWLEDGE_STORE, pkg);
    expect(installed.entries[0]?.status).toBe("candidate");
  });

  it("creates consent-based feedback without project names or geometry", () => {
    const candidate = createKnowledgeCandidate({ dialogId: "d3", prompt: "customer", projectName: "Kunde Alpha", kind: "correction", title: "Correction", rule: "Werkstoff prüfen", rationale: "Qualität", scope: "project" });
    const feedback = buildConsentBasedFeedback([{ ...candidate, status: "approved" }], "core-cad-1", "inventor");
    expect(feedback.userConsent).toBe(true);
    expect(feedback.includedProjectNames).toBe(false);
    expect(feedback.includedSourceGeometry).toBe(false);
  });

  it("seals a package and detects later changes", async () => {
    const pkg = buildKnowledgePackage({ packageId: "core-cad-1", publisher: "Konstruktionsprogramm", entries: [] });
    const sealed = await sealKnowledgePackage(pkg);
    expect((await verifyKnowledgePackageIntegrity(sealed)).valid).toBe(true);
    const changed = { ...sealed, publisher: "Manipuliert" };
    expect((await verifyKnowledgePackageIntegrity(changed)).valid).toBe(false);
  });
});
