import { describe, expect, it } from "vitest";
import { buildProjectWorkspaceManifest, deriveWorkspace } from "../client/src/lib/projectWorkspace";

describe("project workspace provisioning", () => {
  it("derives shared and user-specific standard locations", () => {
    const folders = deriveWorkspace("C:\\Projekte\\Anlage\\Anlage.ipj", "Anlage");
    expect(folders.publicLibraries).toContain("Bibliotheken");
    expect(folders.publicPurchasedParts).toContain("Kaufteile");
    expect(folders.publicTemplates).toContain("Vorlagen");
    expect(folders.userHandbook).toContain("user-konstruktionshandbuch.md");
    expect(folders.userKnowledge).toContain("Wissen");
  });

  it("enables automatic first-run provisioning and settings-only path changes", () => {
    const manifest = buildProjectWorkspaceManifest("C:\\Projekte\\Anlage\\Anlage.ipj", "Anlage");
    expect(manifest.format).toBe("konstruktionsprogramm.project-workspace.v2");
    expect(manifest.provisioning.automaticOnFirstRun).toBe(true);
    expect(manifest.provisioning.createInventorProjectFile).toBe(true);
    expect(manifest.provisioning.pathsEditableOnlyInSettings).toBe(true);
    expect(manifest.handbook.humanApprovalRequired).toBe(true);
  });
});
