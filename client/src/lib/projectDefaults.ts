export type ProjectDefaults = {
  drawingNumberRule: string;
  fileNumberRule: string;
  manufacturing: string;
  loadCases: string;
};

export const DEFAULT_PROJECT_DEFAULTS: ProjectDefaults = {
  drawingNumberRule: "KD-Z-00900 fortlaufend",
  fileNumberRule: "AP-0537 fortlaufend",
  manufacturing: "Laser, Drehen, Bohren, Schweißen, Einkauf",
  loadCases: "statisch, Bremsen, Kurvenfahrt, Stoß, Ermüdung",
};

const globalKey = "konstruktionsprogramm.projectDefaults";
const projectKey = (projectId: string) => `${globalKey}.${projectId}`;

function read(key: string): Partial<ProjectDefaults> {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") as Partial<ProjectDefaults>;
  } catch {
    return {};
  }
}

export function loadProjectDefaults(projectId?: string): ProjectDefaults {
  return {
    ...DEFAULT_PROJECT_DEFAULTS,
    ...read(globalKey),
    ...(projectId ? read(projectKey(projectId)) : {}),
  };
}

export function saveProjectDefaults(values: Partial<ProjectDefaults>, projectId?: string): ProjectDefaults {
  const current = loadProjectDefaults(projectId);
  const next = { ...current, ...values };
  localStorage.setItem(projectId ? projectKey(projectId) : globalKey, JSON.stringify(next));
  return next;
}
