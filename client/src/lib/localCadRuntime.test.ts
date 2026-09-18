import { describe, expect, it } from "vitest";
import { buildWorkspaceBootstrapPlan, LOCAL_CAD_RUNTIME } from "./localCadRuntime";
import { buildProjectWorkspaceManifest } from "./projectWorkspace";

describe("local CAD runtime", () => {
  it("uses direct embedded local integration without a connector", () => {
    expect(LOCAL_CAD_RUNTIME.mode).toBe("standalone_local_cad_application");
    expect(LOCAL_CAD_RUNTIME.integration.architecture).toBe("embedded_direct_local_integration");
    expect(LOCAL_CAD_RUNTIME.integration.separateConnectorRequired).toBe(false);
    expect(LOCAL_CAD_RUNTIME.integration.networkExposure).toBe("none");
  });
  it("plans folder creation and manifests beside the Inventor project", () => {
    const plan = buildWorkspaceBootstrapPlan(buildProjectWorkspaceManifest("C:\\CAD\\Demo\\Demo.ipj", "Demo"));
    expect(plan.foldersToCreate).toContain("C:\\CAD\\Demo\\_automation");
    expect(plan.manifestsToWrite.some(path => path.endsWith("runtime.json"))).toBe(true);
  });
});
