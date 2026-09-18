import { describe, expect, it } from "vitest";
import { buildWorkspaceBootstrapPlan, LOCAL_CAD_RUNTIME } from "./localCadRuntime";
import { buildProjectWorkspaceManifest } from "./projectWorkspace";

describe("local CAD runtime", () => {
  it("uses loopback IPC and integrated application mode", () => {
    expect(LOCAL_CAD_RUNTIME.mode).toBe("installed_local_application");
    expect(LOCAL_CAD_RUNTIME.ipc.host).toBe("127.0.0.1");
    expect(LOCAL_CAD_RUNTIME.ipc.networkExposure).toBe("loopback_only");
  });
  it("plans folder creation and manifests beside the Inventor project", () => {
    const plan = buildWorkspaceBootstrapPlan(buildProjectWorkspaceManifest("C:\\CAD\\Demo\\Demo.ipj", "Demo"));
    expect(plan.foldersToCreate).toContain("C:\\CAD\\Demo\\_automation");
    expect(plan.manifestsToWrite.some(path => path.endsWith("runtime.json"))).toBe(true);
  });
});
