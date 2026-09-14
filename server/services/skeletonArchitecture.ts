export type SkeletonModuleKind = "environment" | "subassembly" | "repeatable_unit";
export type SkeletonDetailLevel = "envelope" | "interface" | "detailed";

export type SkeletonModuleInput = {
  name: string;
  kind: SkeletonModuleKind;
  quantity?: number;
  repeatable?: boolean;
  description?: string;
};

export type SkeletonModulePlan = {
  moduleId: string;
  name: string;
  kind: SkeletonModuleKind;
  quantity: number;
  repeatable: boolean;
  skeletonRequired: true;
  skeletonFileName: string;
  assemblyFileName: string;
  detailLevel: SkeletonDetailLevel;
  role: string;
  description?: string;
};

export type SkeletonArchitecturePlan = {
  planVersion: "1.0";
  skeletonPolicy: "required_for_large_assemblies";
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

function roleFor(kind: SkeletonModuleKind, repeatable: boolean) {
  if (kind === "environment") return "Leitgeometrie für räumliche Umgebung und Einbauräume";
  if (repeatable) return "Wiederverwendbares parametrisierbares Modul";
  return "Eigenständige funktionale Unterbaugruppe";
}

export function planSkeletonArchitecture(
  mainAssemblyName: string,
  modules: SkeletonModuleInput[],
): SkeletonArchitecturePlan {
  const main = slug(mainAssemblyName);
  const normalizedModules = modules.map((module, index) => {
    const name = slug(module.name);
    const repeatable = module.repeatable ?? module.kind === "repeatable_unit";
    const quantity = Math.max(1, Math.floor(module.quantity ?? 1));
    return {
      moduleId: `SK-${String(index + 1).padStart(3, "0")}-${name.toUpperCase()}`,
      name: module.name,
      kind: module.kind,
      quantity,
      repeatable,
      skeletonRequired: true as const,
      skeletonFileName: `${main}_${name}_Skeleton.ipt`,
      assemblyFileName: `${main}_${name}.iam`,
      detailLevel: "interface" as const,
      role: roleFor(module.kind, repeatable),
      description: module.description,
    };
  });

  return {
    planVersion: "1.0",
    skeletonPolicy: "required_for_large_assemblies",
    firstQuestion:
      "Welche einzelnen Umgebungen, funktionalen Unterbaugruppen und wiederverwendbaren Einheiten benötigen jeweils ein eigenes Skeleton?",
    mainAssembly: {
      name: mainAssemblyName,
      skeletonFileName: `${main}_Skeleton.ipt`,
      assemblyFileName: `${main}.iam`,
    },
    modules: normalizedModules,
    nextQuestions: [
      "Welche Module sind eigenständige Umgebungen mit eigener Leitgeometrie?",
      "Welche Module werden mehrfach kopiert und parametrisch variiert?",
      "Welche Kauf- und Normteile werden nur in die IAM eingesetzt und nicht selbst konstruiert?",
      "Welche Schnittstellen zwischen den Skeletons müssen verbindlich definiert werden?",
      "Welcher Detailgrad soll zunächst erzeugt werden: Einbauraum, Schnittstelle oder fertigungsgerechtes Detail?",
    ],
    rules: [
      "Eine große Baugruppe erhält immer ein Haupt-Skeleton.",
      "Jede eigenständige Umgebung oder funktionale Unterbaugruppe erhält standardmäßig ein eigenes Sub-Skeleton.",
      "Konstruktionsgeometrie liegt im Skeleton; Kauf- und Normteile werden in der IAM ergänzt.",
      "Wiederholbare Einheiten werden einmal als parametrisches Skeleton aufgebaut und anschließend instanziiert oder kopiert.",
      "Abweichungen von der Skeleton-Regel müssen begründet und freigegeben werden.",
    ],
  };
}
