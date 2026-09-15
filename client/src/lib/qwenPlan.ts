import { PlannerModule, ModuleKind, ConstructionEffort, SkeletonUse } from "./skeletonPlanner";

type QwenModule = { name?: unknown; kind?: unknown; quantity?: unknown; description?: unknown; effort?: unknown; skeletonUse?: unknown; decision?: unknown; rationale?: unknown };

export function plannerModulesFromQwen(payload: unknown): PlannerModule[] {
  const modules = payload && typeof payload === "object" && Array.isArray((payload as { modules?: unknown }).modules) ? (payload as { modules: QwenModule[] }).modules : [];
  const mapped = modules.map((module, index) => normalizeModule(module, index)).filter(Boolean) as PlannerModule[];
  return mapped.length ? mapped : [];
}

function normalizeModule(module: QwenModule, index: number): PlannerModule | null {
  const name = typeof module.name === "string" && module.name.trim() ? module.name.trim() : `Qwen-Modul ${index + 1}`;
  const kind = normalizeKind(module.kind);
  const effort = normalizeEffort(module.effort);
  const skeletonUse = normalizeSkeletonUse(module.skeletonUse);
  const decision = module.decision === "finished_part" ? "finished_part" : "skeleton";
  return {
    id: index + 1,
    name,
    kind,
    quantity: typeof module.quantity === "number" && Number.isFinite(module.quantity) ? Math.max(1, Math.round(module.quantity)) : 1,
    description: typeof module.description === "string" ? module.description : "Von Qwen vorgeschlagene Unterbaugruppe",
    effort,
    skeletonUse,
    decision,
    rationale: typeof module.rationale === "string" ? module.rationale : "Aus lokalem Qwen-JSON übernommen.",
  };
}

function normalizeKind(value: unknown): ModuleKind { return value === "environment" || value === "repeatable_unit" ? value : "subassembly"; }
function normalizeEffort(value: unknown): ConstructionEffort { return value === "low" || value === "high" ? value : "medium"; }
function normalizeSkeletonUse(value: unknown): SkeletonUse { return value === "recommended" ? "recommended" : "reserved"; }
