import { describe, expect, it } from "vitest";
import { addKnowledgeSource, buildCadKnowledgeContext, buildDeveloperKnowledgeReturn, createKnowledgeTopology, resolveKnowledgeSources } from "./knowledgeTopology";

describe("knowledge topology", () => {
  const source = (id: string, layer: "program" | "company" | "project", approved = true) => ({ id, layer, kind: "construction_guideline" as const, fileName: `${id}.pdf`, relativePath: `${layer}/${id}.pdf`, title: id, description: `${layer} rule`, approved, importedAt: "2026-10-08T00:00:00.000Z" });

  it("keeps program, company and project knowledge ordered", () => {
    let topology = createKnowledgeTopology({ companyRoot: "C:\\Firma", projectRoot: "C:\\Firma\\Projekt", companyId: "firma", projectId: "projekt" });
    topology = addKnowledgeSource(topology, source("project-rule", "project"));
    topology = addKnowledgeSource(topology, source("program-rule", "program"));
    topology = addKnowledgeSource(topology, source("company-rule", "company"));
    expect(resolveKnowledgeSources(topology).map(item => item.id)).toEqual(["program-rule", "company-rule", "project-rule"]);
    expect(buildCadKnowledgeContext(topology)).toContain("project/project-rule.pdf");
  });

  it("does not apply unapproved specifications", () => {
    const topology = addKnowledgeSource(createKnowledgeTopology({ companyRoot: "C:\\Firma", projectRoot: "C:\\Projekt" }), source("pending", "project", false));
    expect(resolveKnowledgeSources(topology)).toHaveLength(0);
  });

  it("creates a consent-gated developer return without company or geometry data", () => {
    const result = buildDeveloperKnowledgeReturn({ userConsent: true, approvedFeedback: [{ title: "Gemeinsamer Nullpunkt", rule: "Skeletons verwenden WCS als gemeinsamen Ursprung.", rationale: "Reproduzierbare Baugruppenplatzierung.", examples: ["Unterbaugruppen am WCS ausrichten"] }] });
    expect(result.includedCompanyNames).toBe(false);
    expect(result.includedSourceGeometry).toBe(false);
    expect(() => buildDeveloperKnowledgeReturn({ userConsent: false, approvedFeedback: [] })).toThrow("ausdrückliche Zustimmung");
  });
});
