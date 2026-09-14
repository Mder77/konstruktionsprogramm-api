export type VisualizationExportFormat = "fbx" | "step" | "obj" | "stl";
export type VisualizationLinkMode = "linked" | "frozen" | "simplified";

export type InventorExportSource = {
  projectId: number;
  assemblyFileId?: number;
  assemblyPath: string;
  assemblyName: string;
  inventorRevision: string;
  units?: "mm" | "cm" | "m";
};

export type VisualizationExportRequest = {
  source: InventorExportSource;
  format: VisualizationExportFormat;
  linkMode: VisualizationLinkMode;
  targetDirectory: string;
  includeSubassemblies: boolean;
  includeMaterials: boolean;
  includePartNumbers: boolean;
  includeHiddenComponents: boolean;
  simplifyToleranceMm?: number;
};

export function buildVisualizationExportManifest(request: VisualizationExportRequest) {
  const safeName = request.source.assemblyName.replace(/[^a-zA-Z0-9._-]+/g, "_");
  const extension = request.format;
  const revision = request.source.inventorRevision.replace(/[^a-zA-Z0-9._-]+/g, "_");
  const outputName = `${safeName}_R${revision}.${extension}`;

  return {
    manifestVersion: "1.0",
    jobType: "inventor_to_3dsmax",
    createdAt: new Date().toISOString(),
    source: {
      projectId: request.source.projectId,
      assemblyFileId: request.source.assemblyFileId ?? null,
      assemblyPath: request.source.assemblyPath,
      assemblyName: request.source.assemblyName,
      inventorRevision: request.source.inventorRevision,
      units: request.source.units ?? "mm",
    },
    export: {
      format: request.format,
      linkMode: request.linkMode,
      includeSubassemblies: request.includeSubassemblies,
      includeMaterials: request.includeMaterials,
      includePartNumbers: request.includePartNumbers,
      includeHiddenComponents: request.includeHiddenComponents,
      simplifyToleranceMm: request.simplifyToleranceMm ?? null,
    },
    output: {
      targetDirectory: request.targetDirectory,
      geometryFile: `${request.targetDirectory.replace(/[\\/]$/, "")}/${outputName}`,
      manifestFile: `${request.targetDirectory.replace(/[\\/]$/, "")}/${safeName}_R${revision}.visualization.json`,
    },
    execution: {
      executor: "local_cad_visualization_agent",
      inventorAction: "open_and_export",
      maxAction: "import_and_prepare_scene",
      requiresWindowsWorkstation: true,
      renderReady: false,
    },
    validation: {
      status: "pending",
      checks: [
        "Inventor-Datei erreichbar",
        "Revision entspricht dem Projektstand",
        "Einheiten festgelegt",
        "Exportdatei erzeugt",
        "3ds-Max-Import erfolgreich",
      ],
    },
  };
}
