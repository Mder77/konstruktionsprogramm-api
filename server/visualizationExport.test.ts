import { describe, expect, it } from "vitest";
import { buildVisualizationExportManifest } from "./services/visualizationExport";

describe("visualization export", () => {
  it("builds a revisioned FBX manifest for the local agent", () => {
    const manifest = buildVisualizationExportManifest({
      source: {
        projectId: 7,
        assemblyFileId: 21,
        assemblyPath: "C:\\CAD\\Fahrzeug_B.iam",
        assemblyName: "Fahrzeug_B",
        inventorRevision: "B",
      },
      format: "fbx",
      linkMode: "linked",
      targetDirectory: "D:\\Visualisierung\\Fahrzeug_B",
      includeSubassemblies: true,
      includeMaterials: true,
      includePartNumbers: true,
      includeHiddenComponents: false,
    });

    expect(manifest.jobType).toBe("inventor_to_3dsmax");
    expect(manifest.output.geometryFile).toContain("Fahrzeug_B_RB.fbx");
    expect(manifest.execution.requiresWindowsWorkstation).toBe(true);
    expect(manifest.source.inventorRevision).toBe("B");
  });
});
