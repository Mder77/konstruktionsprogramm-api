export type SceneElementKind = "cad_model" | "environment" | "utility" | "material";
export type CameraShot = { id: string; title: string; description: string; durationSeconds: number; path: string; target?: string };
export type RenderSettings = { engine: "3ds_max_local"; renderer: "Arnold" | "V-Ray" | "Corona" | "Scanline"; resolution: string; frameRate: number; outputFormat: "mp4" | "png_sequence"; outputDirectory?: string };
export type VisualizationScenario = {
  title: string;
  description: string;
  cadAssets: string[];
  environmentAssets: string[];
  materials: Array<{ target: string; material: string; color?: string; roughness?: number; metallic?: number }>;
  lighting: Array<{ name: string; type: "sun" | "area" | "sky" | "exposure"; intensity?: number; color?: string; description: string }>;
  shots: CameraShot[];
  render: RenderSettings;
};

function slug(value: string) { return value.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "visualisierung"; }

export function buildVisualizationScenarioManifest(input: VisualizationScenario) {
  const id = slug(input.title);
  return {
    format: "konstruktionsprogramm.3dsmax-scenario.v2",
    jobType: "inventor_to_3dsmax_video",
    createdAt: new Date().toISOString(),
    source: { description: input.description, cadAssets: input.cadAssets },
    scene: { environmentAssets: input.environmentAssets, materials: input.materials, lighting: input.lighting },
    shots: input.shots,
    render: input.render,
    execution: { executor: "local_3dsmax_visualization_agent", importAction: "import_inventor_exports", sceneAction: "build_scene_from_manifest", scriptAction: "generate_and_review_maxscript", renderAction: "render_shots_locally", requiresWindowsWorkstation: true, humanReviewRequired: true, networkRequired: false },
    validation: { status: "pending", checks: ["Eingabedateien geprüft", "Inventor-Export vorhanden", "Szenenobjekte geprüft", "Materialien geprüft", "Licht geprüft", "Kamerafahrten geprüft", "Renderer und Ausgabe geprüft", "Renderausgabe lokal erzeugt"] },
  };
}

export function scenarioFromQwen(value: Record<string, unknown>, description: string): VisualizationScenario {
  const asStrings = (v: unknown) => Array.isArray(v) ? v.map(String).filter(Boolean) : [];
  const objectList = (v: unknown) => Array.isArray(v) ? v.map(x => (x && typeof x === "object" ? x : {}) as Record<string, unknown>) : [];
  const materials = objectList(value.materials).map(item => ({ target: String(item.target ?? "Szene"), material: String(item.material ?? "Standard"), ...(item.color ? { color: String(item.color) } : {}), ...(item.roughness !== undefined ? { roughness: Number(item.roughness) } : {}), ...(item.metallic !== undefined ? { metallic: Number(item.metallic) } : {}) }));
  const lighting = objectList(value.lighting).map(item => ({ name: String(item.name ?? "Licht"), type: (["sun", "area", "sky", "exposure"].includes(String(item.type)) ? String(item.type) : "area") as "sun" | "area" | "sky" | "exposure", ...(item.intensity !== undefined ? { intensity: Number(item.intensity) } : {}), ...(item.color ? { color: String(item.color) } : {}), description: String(item.description ?? "Szenenbeleuchtung") }));
  const shots = objectList(value.shots).map((item, i) => ({ id: `shot-${i + 1}`, title: String(item.title ?? `Aufnahme ${i + 1}`), description: String(item.description ?? "Szenenaufnahme"), durationSeconds: Number(item.durationSeconds ?? 8), path: String(item.path ?? "Freie Kamerafahrt"), ...(item.target ? { target: String(item.target) } : {}) }));
  const renderValue = (value.render && typeof value.render === "object" ? value.render : {}) as Record<string, unknown>;
  return { title: String(value.title ?? "Lokale 3ds-Max-Visualisierung"), description, cadAssets: asStrings(value.cadAssets), environmentAssets: asStrings(value.environmentAssets), materials, lighting, shots, render: { engine: "3ds_max_local", renderer: (["Arnold", "V-Ray", "Corona", "Scanline"].includes(String(renderValue.renderer)) ? String(renderValue.renderer) : "Arnold") as RenderSettings["renderer"], resolution: String(renderValue.resolution ?? "1920x1080"), frameRate: Number(renderValue.frameRate ?? 25), outputFormat: renderValue.outputFormat === "png_sequence" ? "png_sequence" : "mp4", ...(renderValue.outputDirectory ? { outputDirectory: String(renderValue.outputDirectory) } : {}) } };
}
