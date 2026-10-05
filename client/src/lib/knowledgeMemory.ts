export type KnowledgeScope = "global" | "customer" | "project";
export type KnowledgeStatus = "candidate" | "approved" | "rejected";
export type KnowledgeKind = "behavior_rule" | "construction_principle" | "question_pattern" | "correction";

export type KnowledgeEntry = {
  id: string;
  scope: KnowledgeScope;
  projectName?: string;
  customerName?: string;
  kind: KnowledgeKind;
  title: string;
  rule: string;
  rationale: string;
  examples: string[];
  sourceDialogId: string;
  sourcePromptHash: string;
  createdAt: string;
  updatedAt: string;
  status: KnowledgeStatus;
  confidence: number;
  reviewedBy?: "user";
  reviewedAt?: string;
};

export type KnowledgeStore = {
  format: "konstruktionsprogramm.knowledge-store.v1";
  version: number;
  storagePolicy: { folder: string; globalFile: string; projectFilePattern: string; keepSourceDialogs: boolean; applyOnlyApprovedGlobalRules: boolean };
  entries: KnowledgeEntry[];
};

export const DEFAULT_KNOWLEDGE_STORE: KnowledgeStore = {
  format: "konstruktionsprogramm.knowledge-store.v1", version: 1,
  storagePolicy: { folder: "Projektordner\\_knowledge", globalFile: "Projektordner\\_knowledge\\global-behaviors.json", projectFilePattern: "Projektordner\\_knowledge\\customers\\<Kundenname>\\projects\\<Projektname>.json", keepSourceDialogs: true, applyOnlyApprovedGlobalRules: true }, entries: [],
};

function stableHash(value: string) { let hash = 2166136261; for (let index = 0; index < value.length; index += 1) hash = Math.imul(hash ^ value.charCodeAt(index), 16777619); return (hash >>> 0).toString(16).padStart(8, "0"); }

export function createKnowledgeCandidate(input: { dialogId: string; prompt: string; projectName?: string; customerName?: string; scope?: KnowledgeScope; kind: KnowledgeKind; title: string; rule: string; rationale: string; examples?: string[]; confidence?: number; now?: Date }): KnowledgeEntry {
  const now = (input.now ?? new Date()).toISOString();
  return { id: `knowledge-${stableHash(`${input.dialogId}|${input.title}|${input.rule}`)}`, scope: input.scope ?? (input.projectName ? "project" : input.customerName ? "customer" : "global"), projectName: input.projectName, customerName: input.customerName, kind: input.kind, title: input.title.trim(), rule: input.rule.trim(), rationale: input.rationale.trim(), examples: input.examples ?? [], sourceDialogId: input.dialogId, sourcePromptHash: stableHash(input.prompt), createdAt: now, updatedAt: now, status: "candidate", confidence: Math.max(0, Math.min(1, input.confidence ?? 0.6)) };
}

export function reviewKnowledgeEntry(store: KnowledgeStore, entryId: string, decision: "approve" | "reject", now = new Date()): KnowledgeStore { return { ...store, version: store.version + 1, entries: store.entries.map(entry => entry.id === entryId ? { ...entry, status: decision === "approve" ? "approved" : "rejected", reviewedBy: "user", reviewedAt: now.toISOString(), updatedAt: now.toISOString() } : entry) }; }
export function upsertKnowledgeEntry(store: KnowledgeStore, candidate: KnowledgeEntry): KnowledgeStore { const existing = store.entries.find(entry => entry.id === candidate.id); if (existing) return { ...store, entries: store.entries.map(entry => entry.id === candidate.id ? { ...entry, examples: Array.from(new Set([...entry.examples, ...candidate.examples])), confidence: Math.max(entry.confidence, candidate.confidence), updatedAt: candidate.updatedAt } : entry) }; return { ...store, version: store.version + 1, entries: [...store.entries, candidate] }; }
export function getApplicableKnowledge(store: KnowledgeStore, projectName?: string, customerName?: string): KnowledgeEntry[] { return store.entries.filter(entry => entry.status === "approved" && (entry.scope === "global" || (entry.scope === "customer" && entry.customerName === customerName) || (entry.scope === "project" && entry.projectName === projectName))); }
export function buildKnowledgeContext(store: KnowledgeStore, projectName?: string, customerName?: string): string { const entries = getApplicableKnowledge(store, projectName, customerName); if (!entries.length) return "Noch keine freigegebenen Verhaltensregeln vorhanden. Aus diesem Dialog dürfen nur prüfpflichtige Kandidaten abgeleitet werden."; return entries.map((entry, index) => `${index + 1}. [${entry.kind}] ${entry.title}: ${entry.rule} (Begründung: ${entry.rationale})`).join("\n"); }
export function serializeKnowledgeStore(store: KnowledgeStore) { return JSON.stringify(store, null, 2); }
const KNOWLEDGE_STORAGE_KEY = "konstruktionsprogramm.knowledge-store.v1";
export function loadKnowledgeStore(): KnowledgeStore { if (typeof window === "undefined") return DEFAULT_KNOWLEDGE_STORE; try { const raw = window.localStorage.getItem(KNOWLEDGE_STORAGE_KEY); if (!raw) return DEFAULT_KNOWLEDGE_STORE; const parsed = JSON.parse(raw) as KnowledgeStore; return parsed.format === DEFAULT_KNOWLEDGE_STORE.format && Array.isArray(parsed.entries) ? parsed : DEFAULT_KNOWLEDGE_STORE; } catch { return DEFAULT_KNOWLEDGE_STORE; } }
export function saveKnowledgeStore(store: KnowledgeStore) { if (typeof window !== "undefined") window.localStorage.setItem(KNOWLEDGE_STORAGE_KEY, serializeKnowledgeStore(store)); }
export function parseKnowledgeStore(raw: string): KnowledgeStore { const parsed = JSON.parse(raw) as KnowledgeStore; if (parsed.format !== DEFAULT_KNOWLEDGE_STORE.format || !Array.isArray(parsed.entries)) throw new Error("Ungültiges Konstruktionsprogramm-Wissensformat."); return { ...DEFAULT_KNOWLEDGE_STORE, ...parsed, entries: parsed.entries }; }
export function mergeKnowledgeStores(base: KnowledgeStore, incoming: KnowledgeStore): KnowledgeStore { return incoming.entries.reduce((store, entry) => upsertKnowledgeEntry(store, entry), base); }
export function downloadKnowledgeStore(store: KnowledgeStore, projectName?: string) { const blob = new Blob([serializeKnowledgeStore(store)], { type: "application/json;charset=utf-8" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${projectName ? `${projectName}_` : ""}knowledge-store.json`; anchor.click(); URL.revokeObjectURL(url); }
