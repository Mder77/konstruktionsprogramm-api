export type ModuleKind = "environment" | "subassembly" | "repeatable_unit";
export type ConstructionEffort = "low" | "medium" | "high";
export type SkeletonUse = "recommended" | "reserved";

export type PlannerModule = {
  id: number;
  name: string;
  kind: ModuleKind;
  quantity: number;
  description: string;
  effort: ConstructionEffort;
  skeletonUse: SkeletonUse;
  decision: "skeleton" | "finished_part";
  rationale: string;
};

const knownModules = [
  { pattern: /container/i, name: "Container", kind: "environment" as const, description: "Räumliche Umgebung und Einbauraum" },
  { pattern: /serverraum|server.?raum/i, name: "Serverraum", kind: "subassembly" as const, description: "Regale, Serveraufstellung und Anschlüsse" },
  { pattern: /server/i, name: "Server", kind: "repeatable_unit" as const, description: "Wiederholbare Servereinheit" },
  { pattern: /wärmekraftwerk|kraftwerk/i, name: "Wärmekraftwerk", kind: "environment" as const, description: "Technische Anlage mit Medienanschlüssen" },
  { pattern: /kamin|schornstein/i, name: "Industriekamin", kind: "subassembly" as const, description: "Kamin, Leitungsanschluss und Isolierung" },
  { pattern: /trafostation|transformator/i, name: "Trafostation", kind: "environment" as const, description: "Stromverteilung und Transformator" },
  { pattern: /regal/i, name: "Serverregale", kind: "subassembly" as const, description: "Tragstruktur für wiederholte Einheiten" },
];

export function suggestModules(description: string): PlannerModule[] {
  const modules: PlannerModule[] = [];
  for (const candidate of knownModules) {
    if (!candidate.pattern.test(description)) continue;
    if (modules.some(module => module.name === candidate.name)) continue;
    const isRepeatable = candidate.kind === "repeatable_unit";
    const hasInterfaces = /anbindung|leitung|kabel|anschluss|strom|abgas/i.test(description);
    const hasCustomGeometry = /isolierung|regal|rahmen|kamin|rohr/i.test(description);
    const signalCount = [candidate.kind === "environment", hasInterfaces, hasCustomGeometry, isRepeatable].filter(Boolean).length;
    const effort: ConstructionEffort = signalCount >= 3 ? "high" : signalCount >= 2 ? "medium" : "low";
    modules.push({
      id: modules.length + 1,
      name: candidate.name,
      kind: candidate.kind,
      quantity: isRepeatable ? extractQuantity(description, candidate.name) : 1,
      description: candidate.description,
      effort,
      skeletonUse: effort === "high" ? "recommended" : "reserved",
      decision: effort === "high" ? "skeleton" : "finished_part",
      rationale: effort === "high" ? "Viele Schnittstellen oder eigene Leitgeometrie erkannt." : "Skeleton wird reserviert; Fertigteil bleibt möglich.",
    });
  }
  return modules.length ? modules : [{
    id: 1,
    name: "Noch zu definierende Unterbaugruppe",
    kind: "subassembly",
    quantity: 1,
    description: "Aus der Beschreibung noch nicht eindeutig erkannt",
    effort: "medium",
    skeletonUse: "reserved",
    decision: "skeleton",
    rationale: "Platzhalter, bis die Unterbaugruppe konkretisiert ist.",
  }];
}

function extractQuantity(description: string, name: string) {
  const match = description.match(new RegExp(`(\\d+)\\s*${name}`, "i"));
  return match ? Math.max(1, Number(match[1])) : 1;
}
