import type { ProjectWorkspaceManifest } from "./projectWorkspace";
import type { InventorHandoffManifest } from "./inventorHandoff";

export type LocalCadRuntime = { mode: "standalone_local_cad_application"; status: "ready_for_local_installation" | "runtime_not_connected"; inventor: { detection: "registry_and_program_files"; launchVerb: "open_project"; supportedProjectFile: ".ipj" }; threeDsMax: { detection: "program_files_and_registry"; launchVerb: "open_scene_or_script"; supportedSceneFiles: string[] }; integration: { architecture: "embedded_direct_local_integration"; separateConnectorRequired: false; networkExposure: "none"; execution: "inside_installed_application" }; };
export type WorkspaceBootstrapPlan = { foldersToCreate: string[]; manifestsToWrite: string[]; runtime: LocalCadRuntime; steps: string[] };
export const LOCAL_CAD_RUNTIME: LocalCadRuntime = { mode: "standalone_local_cad_application", status: "ready_for_local_installation", inventor: { detection: "registry_and_program_files", launchVerb: "open_project", supportedProjectFile: ".ipj" }, threeDsMax: { detection: "program_files_and_registry", launchVerb: "open_scene_or_script", supportedSceneFiles: [".max", ".ms", ".json"] }, integration: { architecture: "embedded_direct_local_integration", separateConnectorRequired: false, networkExposure: "none", execution: "inside_installed_application" } };
export function buildWorkspaceBootstrapPlan(manifest: ProjectWorkspaceManifest): WorkspaceBootstrapPlan { const folders = Object.values(manifest.workspace).filter((folder, index, all) => all.indexOf(folder) === index); const manifestsToWrite = [`${manifest.workspace.projectData}\\workspace.json`, `${manifest.workspace.automation}\\runtime.json`, `${manifest.workspace.automation}\\logs\\bootstrap.log`]; return { foldersToCreate: folders, manifestsToWrite, runtime: LOCAL_CAD_RUNTIME, steps: ["Inventor und 3ds Max durch die installierte Anwendung lokal erkennen", "Versionsnummer und ausführbare Datei prüfen", "Projektunterordner neben der .ipj-Datei anlegen", "Workspace- und Runtime-Manifeste im Projektordner schreiben", "Direkte lokale Inventor-/3ds-Max-Aktion nur auf ausdrücklichen Auftrag ausführen", "Start, Übergabe und Fehler in der Projektakte protokollieren"] }; }

type NativeWebView = { postMessage: (message: unknown) => void; addEventListener: (type: "message", listener: (event: MessageEvent) => void) => void; removeEventListener: (type: "message", listener: (event: MessageEvent) => void) => void };

export function launchInventorManifest(manifest: InventorHandoffManifest): Promise<{ ok: boolean; message: string; manifestPath?: string }> {
  const webView = (window as Window & { chrome?: { webview?: NativeWebView } }).chrome?.webview;
  if (!webView) return Promise.resolve({ ok: false, message: "Die Inventor-Übergabe ist nur in der installierten nativen Anwendung verfügbar." });
  const id = crypto.randomUUID();
  return new Promise(resolve => {
    const timeout = window.setTimeout(() => { webView.removeEventListener("message", onMessage); resolve({ ok: false, message: "Die native Inventor-Brücke antwortet nicht innerhalb des Zeitlimits." }); }, 15000);
    const onMessage = (event: MessageEvent) => {
      const response = event.data as { type?: string; id?: string; ok?: boolean; message?: string; manifestPath?: string };
      if (response.type !== "inventor-launch-response" || response.id !== id) return;
      window.clearTimeout(timeout); webView.removeEventListener("message", onMessage);
      resolve({ ok: Boolean(response.ok), message: response.message || "Keine Inventor-Rückmeldung.", manifestPath: response.manifestPath });
    };
    webView.addEventListener("message", onMessage);
    webView.postMessage({ type: "inventor-launch", id, projectName: manifest.projectName, manifest });
  });
}

export function launchThreeDsMaxManifest(projectName: string, manifest: unknown): Promise<{ ok: boolean; message: string; manifestPath?: string }> {
  const webView = (window as Window & { chrome?: { webview?: NativeWebView } }).chrome?.webview;
  if (!webView) return Promise.resolve({ ok: false, message: "Die 3ds-Max-Übergabe ist nur in der installierten nativen Anwendung verfügbar." });
  const id = crypto.randomUUID();
  return new Promise(resolve => {
    const timeout = window.setTimeout(() => { webView.removeEventListener("message", onMessage); resolve({ ok: false, message: "Die native 3ds-Max-Brücke antwortet nicht innerhalb des Zeitlimits." }); }, 15000);
    const onMessage = (event: MessageEvent) => {
      const response = event.data as { type?: string; id?: string; ok?: boolean; message?: string; manifestPath?: string };
      if (response.type !== "three-ds-max-launch-response" || response.id !== id) return;
      window.clearTimeout(timeout); webView.removeEventListener("message", onMessage);
      resolve({ ok: Boolean(response.ok), message: response.message || "Keine 3ds-Max-Rückmeldung.", manifestPath: response.manifestPath });
    };
    webView.addEventListener("message", onMessage);
    webView.postMessage({ type: "three-ds-max-launch", id, projectName, manifest });
  });
}

export function launchInventorExecutionManifest(projectName: string, manifest: unknown): Promise<{ ok: boolean; message: string; manifestPath?: string }> {
  const webView = (window as Window & { chrome?: { webview?: NativeWebView } }).chrome?.webview;
  if (!webView) return Promise.resolve({ ok: false, message: "Die Inventor-Übergabe ist nur in der installierten nativen Anwendung verfügbar." });
  const id = crypto.randomUUID();
  return new Promise(resolve => {
    const timeout = window.setTimeout(() => { webView.removeEventListener("message", onMessage); resolve({ ok: false, message: "Die native Inventor-Brücke antwortet nicht innerhalb des Zeitlimits." }); }, 15000);
    const onMessage = (event: MessageEvent) => {
      const response = event.data as { type?: string; id?: string; ok?: boolean; message?: string; manifestPath?: string };
      if (response.type !== "inventor-launch-response" || response.id !== id) return;
      window.clearTimeout(timeout); webView.removeEventListener("message", onMessage);
      resolve({ ok: Boolean(response.ok), message: response.message || "Keine Inventor-Rückmeldung.", manifestPath: response.manifestPath });
    };
    webView.addEventListener("message", onMessage);
    webView.postMessage({ type: "inventor-launch", id, projectName, manifest });
  });
}
