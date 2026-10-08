import { describe, expect, it } from "vitest";
import { canStartApplication, planInstallerSteps } from "./services/installerWizard";

describe("installer wizard", () => {
  it("updates old Ollama, loads missing model and configures local Whisper without manual commands", () => {
    const steps = planInstallerSteps([
      { component: "ollama", installed: true, reachable: true, currentVersion: "0.4.0", requiredVersion: "0.5.0" },
      { component: "qwen_model", installed: false, modelPresent: false },
      { component: "whisper", installed: true, reachable: false },
      { component: "gpu", installed: true, meetsMinimum: true },
      { component: "memory", installed: true, meetsMinimum: true },
    ]);
    expect(steps.map(step => step.action)).toEqual(["update", "install", "configure", "continue", "continue"]);
    expect(steps.every(step => !step.internalTask.includes("PowerShell") && !step.internalTask.includes("CMD"))).toBe(true);
  });

  it("blocks an insufficient computer with a user-readable explanation", () => {
    const steps = planInstallerSteps([{ component: "gpu", installed: true, meetsMinimum: false, detail: "Mindestens 16 GB VRAM erforderlich." }]);
    expect(steps[0]?.action).toBe("block");
    expect(canStartApplication(steps)).toBe(false);
  });

  it("leaves missing optional CAD applications available for later detection", () => {
    const steps = planInstallerSteps([{ component: "inventor", installed: false }, { component: "three_ds_max", installed: false }]);
    expect(steps.every(step => step.action === "continue")).toBe(true);
    expect(canStartApplication(steps)).toBe(true);
  });
});
