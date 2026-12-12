import { beforeEach, describe, expect, it, vi } from "vitest";
import { getActiveProject, getProjectRoot, loadProjectRegistry, setActiveProject, setProjectRoot, upsertProject } from "./projectRegistry";

describe("project registry", () => {
  const values = new Map<string, string>();
  const localStorageMock = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value), removeItem: (key: string) => values.delete(key), clear: () => values.clear() };
  beforeEach(() => { values.clear(); vi.stubGlobal("window", { localStorage: localStorageMock }); });

  it("switches between two projects without mixing their identities", () => {
    const industry = upsertProject({ id: "industry", name: "Industrieanlage", description: "Kraftwerk", createdAt: "2026-12-11T00:00:00Z", manifestPaths: ["industry.json"] });
    upsertProject({ id: "vehicle", name: "Gemüsefahrzeug", description: "Fahrzeug", createdAt: "2026-12-11T01:00:00Z", manifestPaths: ["vehicle.json"] });
    expect(getActiveProject()?.id).toBe(industry.id);
    expect(setActiveProject("vehicle")?.name).toBe("Gemüsefahrzeug");
    expect(getActiveProject()?.description).toBe("Fahrzeug");
    expect(loadProjectRegistry()).toHaveLength(2);
  });

  it("keeps the active project in storage for the next application load", () => {
    upsertProject({ id: "industry", name: "Industrieanlage", description: "Kraftwerk", createdAt: "2026-12-11T00:00:00Z", manifestPaths: [] });
    setActiveProject("industry");
    expect(getActiveProject()?.id).toBe("industry");
    expect(localStorageMock.getItem("constructionActiveProjectId")).toBe("industry");
  });

  it("stores a project under the selected root with an auditable folder layout", () => {
    setProjectRoot("D:/Firma/Projekte");
    const project = upsertProject({ id: "container", name: "Bürocontainer", description: "", createdAt: "2026-12-12T00:00:00Z", manifestPaths: [] });
    expect(getProjectRoot()).toBe("D:/Firma/Projekte");
    expect(project.projectFolder).toBe("D:/Firma/Projekte/Bürocontainer");
    expect(project.artifactFolders.pflichtenheft).toContain("Projektakte/Pflichtenheft");
    expect(project.artifactFolders.projekthandbuch).toContain("Projektakte/Projekthandbuch");
  });
});
