export type SceneElementKind = "cad_model" | "environment" | "utility" | "material";
export type CameraShot = { id: string; title: string; description: string; durationSeconds: number; path: string };

export type VisualizationScenario = {
  title: string;
  description: string;
  cadAssets: string[];
  environmentAssets: string[];
  materials: Array<{ target: string; material: string; color?: string }>;
  shots: CameraShot[];
  render: { engine: "3ds_max_local"; resolution: string; frameRate: number; outputFormat: "mp4" | "png_sequence" };
};

function slug(value: string) { return value.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "visualisierung"; }

export function buildVisualizationScenarioManifest(input: VisualizationScenario) {
  const id = slug(input.title);
  return {
    format: "konstruktionsprogramm.3dsmax-scenario.v1",
    jobType: "inventor_to_3dsmax_video",
    scenarioId: id,
    createdAt: new Date().toISOString(),
    source: { description: input.description, cadAssets: input.cadAssets },
    scene: { environmentAssets: input.environmentAssets, materials: input.materials },
    shots: input.shots,
    render: input.render,
    execution: {
      executor: "local_3dsmax_visualization_agent",
      importAction: "import_inventor_exports",
      sceneAction: "build_scene_from_manifest",
      renderAction: "render_shots_locally",
      requiresWindowsWorkstation: true,
      humanReviewRequired: true,
    },
    validation: { status: "pending", checks: ["Inventor-Export vorhanden", "Szenenobjekte geprüft", "Materialien geprüft", "Kamerafahrt geprüft", "Renderausgabe lokal erzeugt"] },
  };
}

export function scenarioFromQwen(value: Record<string, unknown>, description: string): VisualizationScenario {
  const asStrings = (v: unknown) => Array.isArray(v) ? v.map(String).filter(Boolean) : [];
  const materials = Array.isArray(value.materials) ? value.materials.map((m) => {
    const item = (m && typeof m === "object" ? m : {}) as Record<string, unknown>;
    return { target: String(item.target ?? "Szene"), material: String(item.material ?? "Standard"), ...(item.color ? { color: String(item.color) } : {}) };
  }) : [];
  const shots = Array.isArray(value.shots) ? value.shots.map((s, i) => {
    const item = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
    return { id: `shot-${i + 1}`, title: String(item.title ?? `Aufnahme ${i + 1}`), description: String(item.description ?? "Szenenaufnahme"), durationSeconds: Number(item.durationSeconds ?? 8), path: String(item.path ?? "Freie Kamerafahrt") };
  }) : [];
  return { title: String(value.title ?? "Lokale 3ds-Max-Visualisierung"), description, cadAssets: asStrings(value.cadAssets), environmentAssets: asStrings(value.environmentAssets), materials, shots, render: { engine: "3ds_max_local", resolution: String((value.render as Record<string, unknown> | undefined)?.resolution ?? "1920x1080"), frameRate: Number((value.render as Record<string, unknown> | undefined)?.frameRate ?? 25), outputFormat: ((value.render as Record<string, unknown> | undefined)?.outputFormat === "png_sequence" ? "png_sequence" : "mp4") } };
}
