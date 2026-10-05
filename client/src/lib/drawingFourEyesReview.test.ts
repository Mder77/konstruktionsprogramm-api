import { describe, expect, it } from "vitest";
import { addAgentFindings, canReleaseDrawing, createDrawingFourEyesReview, recordHumanDecision, resolveFinding } from "./drawingFourEyesReview";
import { buildKnowledgeContext, createKnowledgeCandidate, DEFAULT_KNOWLEDGE_STORE, reviewKnowledgeEntry, upsertKnowledgeEntry } from "./knowledgeMemory";

describe("customer knowledge and drawing four-eyes review", () => {
  it("applies approved customer behavior only to the matching customer", () => {
    const candidate = createKnowledgeCandidate({ dialogId: "dialog-customer", prompt: "Druckbehälter", customerName: "Muster Maschinenbau", scope: "customer", kind: "behavior_rule", title: "Druckbehälterprüfung", rule: "Stutzen und Werkstoffannahmen besonders prüfen.", rationale: "Kundenprozess" });
    const store = reviewKnowledgeEntry(upsertKnowledgeEntry(DEFAULT_KNOWLEDGE_STORE, candidate), candidate.id, "approve");
    expect(buildKnowledgeContext(store, undefined, "Muster Maschinenbau")).toContain("Druckbehälterprüfung");
    expect(buildKnowledgeContext(store, undefined, "Andere Firma")).toContain("Noch keine");
  });

  it("blocks human approval until blocking AI findings are resolved", () => {
    let review = createDrawingFourEyesReview("drawing-1", "hash-1");
    review = addAgentFindings(review, [{ id: "f1", reviewerId: "geometry-agent", severity: "blocking", category: "dimension", message: "Maß fehlt", evidence: "Ansicht A", status: "open" }]);
    expect(() => recordHumanDecision(review, "Ingenieur 2", "approve")).toThrow();
    review = resolveFinding(review, "f1", "resolved");
    review = recordHumanDecision(review, "Ingenieur 2", "approve", "Geprüft");
    expect(canReleaseDrawing(review)).toBe(true);
  });
});
