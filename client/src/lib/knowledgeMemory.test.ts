import { describe, expect, it } from "vitest";
import { buildKnowledgeContext, createKnowledgeCandidate, DEFAULT_KNOWLEDGE_STORE, getApplicableKnowledge, mergeKnowledgeStores, parseKnowledgeStore, reviewKnowledgeEntry, serializeKnowledgeStore, upsertKnowledgeEntry } from "./knowledgeMemory";
import { constructionPrompt } from "./localAiClient";

describe("knowledge memory", () => {
  it("stores a dialog-derived candidate in the separate knowledge store", () => {
    const candidate = createKnowledgeCandidate({ dialogId: "dialog-1", prompt: "Container mit Technikraum", projectName: "Demo", kind: "behavior_rule", title: "Skeleton für große Baugruppen", rule: "Für große Baugruppen zuerst Unterbaugruppen-Skeletons planen.", rationale: "Räumliche Abhängigkeiten bleiben kontrollierbar.", examples: ["Container", "Serverraum"] });
    const store = upsertKnowledgeEntry(DEFAULT_KNOWLEDGE_STORE, candidate);
    expect(store.storagePolicy.folder).toContain("_knowledge");
    expect(store.entries[0]?.status).toBe("candidate");
  });

  it("applies only approved global or matching project knowledge", () => {
    const candidate = createKnowledgeCandidate({ dialogId: "dialog-2", prompt: "Rahmen", kind: "construction_principle", title: "Global rule", rule: "Skeleton bevorzugen.", rationale: "Nachvollziehbare Parameterübergabe." });
    let store = upsertKnowledgeEntry(DEFAULT_KNOWLEDGE_STORE, candidate);
    store = reviewKnowledgeEntry(store, candidate.id, "approve");
    expect(getApplicableKnowledge(store, "Anderes_Projekt")).toHaveLength(1);
    expect(buildKnowledgeContext(store, "Anderes_Projekt")).toContain("Skeleton bevorzugen");
  });

  it("includes the knowledge-candidate contract in every new construction prompt", () => {
    expect(constructionPrompt("Fahrzeug")).toContain("knowledgeCandidates");
    expect(constructionPrompt("Fahrzeug")).toContain("Skeleton-Architekturplan");
  });

  it("round-trips a knowledge file so it can be written back on the PC", () => {
    const candidate = createKnowledgeCandidate({ dialogId: "dialog-import", prompt: "Blech", kind: "behavior_rule", title: "Importregel", rule: "Blechkanten vor Ausgabe prüfen.", rationale: "Fertigungsqualität" });
    const incoming = upsertKnowledgeEntry(DEFAULT_KNOWLEDGE_STORE, candidate);
    const imported = parseKnowledgeStore(serializeKnowledgeStore(incoming));
    const merged = mergeKnowledgeStores(DEFAULT_KNOWLEDGE_STORE, imported);
    expect(merged.entries[0]?.title).toBe("Importregel");
  });
});
