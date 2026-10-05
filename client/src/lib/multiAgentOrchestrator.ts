export type AgentCapability = "ocr" | "construction" | "standards" | "manufacturing" | "visualization" | "review";
export type AgentTaskStatus = "queued" | "running" | "completed" | "failed";
export type LocalModelProfile = { id: string; label: string; capabilities: AgentCapability[]; estimatedVramGb: number; contextWindow: number; preferredConcurrency: number };
export type GpuDevice = { id: string; name: string; vendor: "nvidia" | "amd" | "unknown"; vramGb: number; availableVramGb?: number; detected: boolean };
export type HardwareProfile = { systemRamGb: number; gpus: GpuDevice[]; source: "runtime_detection" | "manual_configuration" | "fallback" };
export type AgentTask = { id: string; capability: AgentCapability; prompt: string; inputFiles: string[]; preferredModel?: string; workspaceId?: string; dependsOn?: string[]; status: AgentTaskStatus };
export type AgentResult = { taskId: string; modelId: string; status: "completed" | "failed"; output?: unknown; error?: string };
export type MultiAgentPlan = { tasks: AgentTask[]; assignments: Array<{ taskId: string; modelId: string; gpuId?: string; workspaceId: string; executionMode: "parallel" | "queued"; reason: string }>; maxParallel: number; coordinationSteps: string[]; hardware: HardwareProfile };

export const DEFAULT_LOCAL_MODELS: LocalModelProfile[] = [
  { id: "qwen3:14b", label: "Qwen 3 14B · Planung / Konstruktion", capabilities: ["construction", "standards", "manufacturing", "review"], estimatedVramGb: 10, contextWindow: 40960, preferredConcurrency: 1 },
  { id: "vision-ocr-local", label: "Lokales Vision-/OCR-Modell", capabilities: ["ocr"], estimatedVramGb: 6, contextWindow: 16384, preferredConcurrency: 1 },
  { id: "visual-scene-local", label: "Lokales Szenenmodell", capabilities: ["visualization"], estimatedVramGb: 8, contextWindow: 32768, preferredConcurrency: 1 },
];

export const FALLBACK_HARDWARE: HardwareProfile = { systemRamGb: 32, gpus: [{ id: "gpu-0", name: "Unbekannte GPU", vendor: "unknown", vramGb: 16, availableVramGb: 16, detected: false }], source: "fallback" };

export function hardwareFromGpus(gpus: GpuDevice[], systemRamGb = 64, source: HardwareProfile["source"] = "manual_configuration"): HardwareProfile { return { systemRamGb, gpus: gpus.length ? gpus : FALLBACK_HARDWARE.gpus, source }; }

export function buildMultiAgentPlan(tasks: AgentTask[], models: LocalModelProfile[] = DEFAULT_LOCAL_MODELS, hardware: HardwareProfile | number = FALLBACK_HARDWARE): MultiAgentPlan {
  const profile = typeof hardware === "number" ? hardwareFromGpus([{ id: "gpu-0", name: "Konfigurierte GPU", vendor: "nvidia", vramGb: hardware, availableVramGb: hardware, detected: false }], 64, "manual_configuration") : hardware;
  const remaining = new Map(profile.gpus.map(gpu => [gpu.id, gpu.availableVramGb ?? gpu.vramGb]));
  const assignments = tasks.map(task => {
    const candidates = models.filter(model => model.capabilities.includes(task.capability)).sort((a, b) => a.estimatedVramGb - b.estimatedVramGb);
    const selected = (task.preferredModel ? candidates.find(model => model.id === task.preferredModel) : undefined) ?? candidates[0] ?? models.find(model => model.capabilities.includes("review")) ?? models[0];
    const gpu = selected ? profile.gpus.filter(candidate => (remaining.get(candidate.id) ?? 0) >= selected.estimatedVramGb).sort((a, b) => (remaining.get(a.id) ?? 0) - (remaining.get(b.id) ?? 0))[0] : undefined;
    if (gpu && selected) remaining.set(gpu.id, (remaining.get(gpu.id) ?? 0) - selected.estimatedVramGb);
    const executionMode: "parallel" | "queued" = gpu ? "parallel" : "queued";
    return { taskId: task.id, modelId: selected?.id ?? "unassigned", gpuId: gpu?.id, workspaceId: task.workspaceId ?? `workspace-${task.id}`, executionMode, reason: selected ? `${selected.label} deckt ${task.capability}${gpu ? ` auf ${gpu.name}` : "; GPU-VRAM nicht ausreichend, Warteschlange/CPU-Auslagerung"}` : "Kein passendes lokales Modell konfiguriert" };
  });
  const assignedCount = assignments.filter(assignment => assignment.gpuId).length;
  const maxParallel = Math.max(1, assignedCount || 1);
  return { tasks, assignments, maxParallel, hardware: profile, coordinationSteps: ["GPU-Inventar erkennen oder manuelle Hardwarekonfiguration verwenden", "OCR und unabhängige Analyse zuerst parallel ausführen", "Konstruktionsplanung erst mit geprüften OCR-Ergebnissen fortsetzen", "Ergebnisse mit IDs und Quellen zusammenführen", "Review-Agent prüft Konflikte und erzeugt Rückfragen", "Keine automatische CAD-Ausführung ohne menschliche Freigabe"] };
}

export async function executeMultiAgentPlan<T>(plan: MultiAgentPlan, run: (task: AgentTask, modelId: string) => Promise<T>): Promise<AgentResult[]> {
  const results: AgentResult[] = [];
  const queue = [...plan.tasks];
  const worker = async () => {
    while (queue.length) {
      const task = queue.shift();
      if (!task) return;
      const modelId = plan.assignments.find(assignment => assignment.taskId === task.id)?.modelId ?? "unassigned";
      try { const output = await run(task, modelId); results.push({ taskId: task.id, modelId, status: "completed", output }); }
      catch (error) { results.push({ taskId: task.id, modelId, status: "failed", error: error instanceof Error ? error.message : "Unbekannter Agentenfehler" }); }
    }
  };
  await Promise.all(Array.from({ length: Math.min(plan.maxParallel, Math.max(1, queue.length)) }, () => worker()));
  return plan.tasks.map(task => results.find(result => result.taskId === task.id) ?? { taskId: task.id, modelId: "unassigned", status: "failed", error: "Aufgabe wurde nicht ausgeführt" });
}

export function createParallelConstructionTasks(parts: Array<{ id: string; name: string; prompt: string; inputFiles?: string[] }>): AgentTask[] {
  return parts.map(part => ({ id: `construction-${part.id}`, capability: "construction", prompt: part.prompt, inputFiles: part.inputFiles ?? [], workspaceId: `assembly-workspace-${part.id}`, status: "queued" }));
}
