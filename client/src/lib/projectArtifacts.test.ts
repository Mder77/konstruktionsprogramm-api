import { describe, expect, it } from "vitest";
import { buildProjectArtifactManifest, exampleProjectScripts } from "./projectArtifacts";

describe("project artifacts", () => {
  it("creates traceable Inventor, 3ds Max and audio artifacts", () => {
    const scripts = exampleProjectScripts("Demo");
    expect(scripts.map(script => script.kind)).toEqual(["inventor_powershell", "3dsmax_maxscript", "audio_manifest"]);
    expect(scripts.every(script => script.sourcePrompt && script.inputs.length && script.outputs.length)).toBe(true);
  });
  it("keeps versions and execution logs in the project policy", () => {
    const manifest = buildProjectArtifactManifest("Demo", exampleProjectScripts("Demo"));
    expect(manifest.storagePolicy.immutableVersions).toBe(true);
    expect(manifest.storagePolicy.keepExecutionLogs).toBe(true);
    expect(manifest.review.checks).toContain("Keine automatische Ausführung ohne Freigabe");
  });
});
