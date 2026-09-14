export type SkeletonModuleKind = "environment" | "subassembly" | "repeatable_unit";
export type SkeletonDetailLevel = "envelope" | "interface" | "detailed";
export type ConstructionEffort = "low" | "medium" | "high";

export type SkeletonModuleInput = {
  name: string;
  kind: SkeletonModuleKind;
  quantity?: number;
  repeatable?: boolean;
  description?: string;
  /** Optional hints from the spoken or written construction brief. */
  hasInterfaces?: boolean;
  hasCustomGeometry?: boolean;
  hasMultipleComponents?: boolean;
};

export type SkeletonModulePlan = {
  moduleId: string;
  name: string;
  kind: SkeletonModuleKind;
  quantity: number;
  repeatable: boolean;
  skeletonRequired: true;
  skeletonReserved: true;
  skeletonUse: "recommended" | "reserved";
  constructionEffort: ConstructionEffort;
  skeletonFileName: string;
  assemblyFileName: string;
  detailLevel: SkeletonDetailLevel;
  role: string;
  nextAction: string;
  description?: string;
};

export type SkeletonArchitecturePlan = {
  planVersion: "1.1";
  skeletonPolicy: "required_for_large_assemblies";
  constructionDescription?: string;
  firstQuestion: string;
  mainAssembly: {
    name: string;
    skeletonFileName: string;
    assemblyFileName: string;
  };
  modules: SkeletonModulePlan[];
  nextQuestions: string[];
  rules: string[];
};

function slug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "Baugruppe";
}

function effortFor(module: SkeletonModuleInput): ConstructionEffort {
  const text = `${module.name} ${module.description ?? ""}`.toLowerCase();
  const signals = [
    module.hasInterfaces,
    module.hasCustomGeometry,
    module.hasMultipleComponents,
    module.kind === "environment",
    /anbindung|leitung|regal|server|kraftwerk|container|kamin|lenkung|rahmen|rohr|schnittstelle/.test(text),
  ].filter(Boolean).length;
  if (signals >= 4) return "high";
  if (signals >= 2) return "medium";
  return "low";
}

function roleFor(kind: SkeletonModuleKind, repeatable: boolean) {
  if (kind === "environment") return "Leitgeometrie für räumliche Umgebung und Einbauräume";
  if (repeatable) return "Wiederverwendbares parametrisierbares Modul";
  return "Eigenständige funktionale Unterbaugruppe";
}

function nextActionFor(effort: ConstructionEffort, repeatable: boolean) {
  if (repeatable) return "Skeleton als wiederverwendbare Einheit vorbereiten";
  if (effort === "high") return "Schnittstellen und Einbauräume zuerst im Skeleton festlegen";
  if (effort === "medium") return "Skeleton reservieren und Fertigteil/Konstruktion klären";
  return "Skeleton als Platzhalter bereithalten; Fertigteil kann später eingesetzt werden";
}

export function planSkeletonArchitecture(
  mainAssemblyName: string,
  modules: SkeletonModuleInput[],
  constructionDescription?: string,
): SkeletonArchitecturePlan {
  const main = slug(mainAssemblyName);
  const normalizedModules = modules.map((module, index) => {
    const name = slug(module.name);
    const repeatable = module.repeatable ?? module.kind === "repeatable_unit";
    const quantity = Math.max(1, Math.floor(module.quantity ?? 1));
    const constructionEffort = effortFor(module);
    const skeletonUse: "recommended" | "reserved" = constructionEffort === "high" || module.hasCustomGeometry || module.hasInterfaces
      ? "recommended"
      : "reserved";
    return {
      moduleId: `SK-${String(index + 1).padStart(3, "0")}-${name.toUpperCase()}`,
      name: module.name,
      kind: module.kind,
      quantity,
      repeatable,
      skeletonRequired: true as const,
      skeletonReserved: true as const,
      skeletonUse,
      constructionEffort,
      skeletonFileName: `${main}_${name}_Skeleton.ipt`,
      assemblyFileName: `${main}_${name}.iam`,
      detailLevel: "interface" as const,
      role: roleFor(module.kind, repeatable),
      nextAction: nextActionFor(constructionEffort, repeatable),
      description: module.description,
    };
  });

  return {
    planVersion: "1.1",
    skeletonPolicy: "required_for_large_assemblies",
    constructionDescription,
    firstQuestion:
      "Welche einzelnen Umgebungen, funktionalen Unterbaugruppen und wiederverwendbaren Einheiten benötigen jeweils ein eigenes Skeleton? Ich reserviere zunächst für jeden größeren Baugruppenblock ein Skeleton; die spätere Nutzung als Konstruktionssteuerung oder der Einbau eines Fertigteils bleibt offen.",
    mainAssembly: {
      name: mainAssemblyName,
      skeletonFileName: `${main}_Skeleton.ipt`,
      assemblyFileName: `${main}.iam`,
    },
    modules: normalizedModules,
    nextQuestions: [
      "Welche Module werden selbst konstruiert und welche werden später als Kauf- oder Fertigteil eingesetzt?",
      "Welche Module haben eigene räumliche Umgebungen, Leitungen, Regale oder Anschlussflächen?",
      "Welche Module werden mehrfach kopiert und parametrisch variiert?",
      "Welche Schnittstellen zwischen den Skeletons müssen verbindlich definiert werden?",
      "Welcher Detailgrad soll zunächst erzeugt werden: Einbauraum, Schnittstelle oder fertigungsgerechtes Detail?",
    ],
    rules: [
      "Eine große Baugruppe erhält immer ein Haupt-Skeleton.",
      "Jeder größere Baugruppenblock erhält zunächst ein eigenes reserviertes Sub-Skeleton, auch wenn später ein Fertig- oder Kaufteil eingesetzt werden kann.",
      "Die KI bewertet aus Beschreibung, Schnittstellen und Geometriehinweisen den voraussichtlichen Konstruktionsaufwand.",
      "Bei hohem Aufwand wird die Skeleton-Nutzung empfohlen; bei geringem Aufwand bleibt das Skeleton als Platzhalter reserviert.",
      "Konstruktionsgeometrie liegt im Skeleton; Kauf- und Normteile werden in der IAM ergänzt.",
      "Wiederholbare Einheiten werden einmal als parametrisches Skeleton aufgebaut und anschließend instanziiert oder kopiert.",
      "Abweichungen von der Skeleton-Regel müssen begründet und freigegeben werden.",
    ],
  };
}
