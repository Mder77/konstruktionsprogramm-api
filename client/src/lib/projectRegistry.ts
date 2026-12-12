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
  projectRoot: string;
  projectFolder: string;
  artifactFolders: {
    pflichtenheft: string;
    projekthandbuch: string;
    cad: string;
    automation: string;
    visualisierung: string;
    fertigung: string;
  };
};

const REGISTRY_KEY = "constructionProjectRegistry";
const ACTIVE_KEY = "constructionActiveProjectId";
const PROJECT_ROOT_KEY = "constructionProjectRoot";
export const DEFAULT_PROJECT_ROOT = "Dokumente/Konstruktionsprogramm Projekte";

function storage(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

export function loadProjectRegistry(): ProjectRegistryEntry[] {
  try {
    const raw = storage()?.getItem(REGISTRY_KEY);
    const projects = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(projects)) return [];
    const root = getProjectRoot();
    return projects.map(project => normalizeProject(project, root));
  } catch { return []; }
}

function safeFolderName(name: string): string {
  return name.trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").replace(/\s+/g, " ").replace(/[. ]+$/, "") || "Unbenanntes Projekt";
}

export function buildProjectStorageLayout(root: string, name: string) {
  const projectFolder = `${root.replace(/[\\/]+$/, "")}/${safeFolderName(name)}`;
  return {
    projectRoot: root,
    projectFolder,
    artifactFolders: {
      pflichtenheft: `${projectFolder}/Projektakte/Pflichtenheft`,
      projekthandbuch: `${projectFolder}/Projektakte/Projekthandbuch`,
      cad: `${projectFolder}/CAD`,
      automation: `${projectFolder}/_automation`,
      visualisierung: `${projectFolder}/Visualisierung`,
      fertigung: `${projectFolder}/Fertigung`,
    },
  };
}

function normalizeProject(project: Partial<ProjectRegistryEntry>, root: string): ProjectRegistryEntry {
  const layout = buildProjectStorageLayout(project.projectRoot || root, project.name || "Unbenanntes Projekt");
  return {
    id: project.id || `KP-${Date.now()}`,
    name: project.name || "Unbenanntes Projekt",
    description: project.description || "",
    descriptionVersions: project.descriptionVersions || [],
    status: project.status || "created",
    createdAt: project.createdAt || new Date(0).toISOString(),
    manifestPaths: project.manifestPaths || [`${layout.projectFolder}/Projektakte/${safeFolderName(project.name || "Unbenanntes Projekt")}-gesamtauftrag.json`],
    ...layout,
    ...(project.artifactFolders ? { artifactFolders: project.artifactFolders } : {}),
    ...(project.projectFolder ? { projectFolder: project.projectFolder } : {}),
  };
}

export function saveProjectRegistry(projects: ProjectRegistryEntry[]): void {
  storage()?.setItem(REGISTRY_KEY, JSON.stringify(projects));
}

export function getProjectRoot(): string {
  return storage()?.getItem(PROJECT_ROOT_KEY) || DEFAULT_PROJECT_ROOT;
}

export function setProjectRoot(root: string): string {
  const normalized = root.trim() || DEFAULT_PROJECT_ROOT;
  storage()?.setItem(PROJECT_ROOT_KEY, normalized);
  return normalized;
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

export function upsertProject(project: Omit<ProjectRegistryEntry, "status" | "projectRoot" | "projectFolder" | "artifactFolders"> & { status?: ProjectRegistryEntry["status"] } & Partial<Pick<ProjectRegistryEntry, "projectRoot" | "projectFolder" | "artifactFolders">>): ProjectRegistryEntry {
  const entry = normalizeProject({ ...project, status: project.status ?? "created" }, project.projectRoot || getProjectRoot());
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
