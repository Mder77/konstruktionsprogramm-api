import { describe, expect, it } from "vitest";
import { buildProjectWorkspaceManifest, deriveWorkspace } from "./projectWorkspace";

describe("project workspace", () => {
  it("keeps all automation folders relative to the Inventor project", () => {
    const folders = deriveWorkspace("C:\\CAD\\Demo\\Demo.ipj");
    expect(folders.automation).toBe("C:\\CAD\\Demo\\_automation");
    expect(folders.visualization).toContain("_visualization");
    expect(folders.projectData).toContain("_project");
  });
  it("does not require a separate connector download", () => {
    const manifest = buildProjectWorkspaceManifest("C:\\CAD\\Demo\\Demo.ipj", "Demo");
    expect(manifest.policy.connectorDownloadRequired).toBe(false);
    expect(manifest.applications.map(app => app.application)).toEqual(["inventor", "3ds_max"]);
  });
});
