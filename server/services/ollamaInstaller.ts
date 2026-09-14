export type OllamaInstallState = "missing" | "installed" | "update_required";

export type OllamaDetection = {
  state: OllamaInstallState;
  currentVersion?: string;
  requiredVersion?: string;
  action: "open_installer" | "none" | "open_updater";
};

export function assessOllamaInstallation(currentVersion?: string, requiredVersion?: string): OllamaDetection {
  if (!currentVersion) return { state: "missing", action: "open_installer" };
  if (requiredVersion && compareVersions(currentVersion, requiredVersion) < 0) {
    return { state: "update_required", currentVersion, requiredVersion, action: "open_updater" };
  }
  return { state: "installed", currentVersion, requiredVersion, action: "none" };
}

function compareVersions(current: string, required: string) {
  const left = current.split(".").map(Number);
  const right = required.split(".").map(Number);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] || 0) - (right[index] || 0);
    if (difference !== 0) return difference;
  }
  return 0;
}
