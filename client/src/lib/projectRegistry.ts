export type ProjectDescriptionVersion = {
  version: number;
  text: string;
  savedAt: string;
};

export type ProjectRegistryEntry = {
  id: string;
  name: string;
  description: string;
  descriptionVersions?: ProjectDescriptionVersion[];
  status: "created" | "active" | "archived";
  createdAt: string;
  manifestPaths: string[];
};

const REGISTRY_KEY = "constructionProjectRegistry";
const ACTIVE_KEY = "constructionActiveProjectId";

function storage(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

export function loadProjectRegistry(): ProjectRegistryEntry[] {
  try {
    const raw = storage()?.getItem(REGISTRY_KEY);
    const projects = raw ? JSON.parse(raw) : [];
    return Array.isArray(projects) ? projects : [];
  } catch { return []; }
}

export function saveProjectRegistry(projects: ProjectRegistryEntry[]): void {
  storage()?.setItem(REGISTRY_KEY, JSON.stringify(projects));
}

export function getActiveProjectId(): string | null { return storage()?.getItem(ACTIVE_KEY) ?? null; }

export function setActiveProject(id: string): ProjectRegistryEntry | null {
  const projects = loadProjectRegistry();
  const selected = projects.find(project => project.id === id);
  if (!selected) return null;
  saveProjectRegistry(projects.map(project => ({ ...project, status: project.id === id ? "active" : project.status === "active" ? "created" : project.status })));
  storage()?.setItem(ACTIVE_KEY, id);
  return { ...selected, status: "active" };
}

export function upsertProject(project: Omit<ProjectRegistryEntry, "status"> & { status?: ProjectRegistryEntry["status"] }): ProjectRegistryEntry {
  const entry: ProjectRegistryEntry = { ...project, status: project.status ?? "created" };
  const projects = loadProjectRegistry();
  saveProjectRegistry([...projects.filter(item => item.id !== entry.id), entry]);
  if (!getActiveProjectId()) setActiveProject(entry.id);
  return entry;
}

export function getActiveProject(): ProjectRegistryEntry | null {
  const projects = loadProjectRegistry();
  const id = getActiveProjectId();
  return projects.find(project => project.id === id) ?? projects.find(project => project.status === "active") ?? projects[0] ?? null;
}
