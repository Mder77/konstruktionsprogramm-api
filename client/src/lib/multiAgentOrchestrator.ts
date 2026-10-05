export type AgentCapability = "ocr" | "construction" | "standards" | "manufacturing" | "visualization" | "review";
export type AgentTaskStatus = "queued" | "running" | "completed" | "failed";
export type LocalModelProfile = { id: string; label: string; capabilities: AgentCapability[]; estimatedVramGb: number; contextWindow: number; preferredConcurrency: number };
export type AgentTask = { id: string; capability: AgentCapability; prompt: string; inputFiles: string[]; preferredModel?: string; status: AgentTaskStatus };
export type AgentResult = { taskId: string; modelId: string; status: "completed" | "failed"; output?: unknown; error?: string };
export type MultiAgentPlan = { tasks: AgentTask[]; assignments: Array<{ taskId: string; modelId: string; reason: string }>; maxParallel: number; coordinationSteps: string[] };

export const DEFAULT_LOCAL_MODELS: LocalModelProfile[] = [
  { id: "qwen3:14b", label: "Qwen 3 14B · Planung / Konstruktion", capabilities: ["construction", "standards", "manufacturing", "review"], estimatedVramGb: 10, contextWindow: 40960, preferredConcurrency: 1 },
  { id: "vision-ocr-local", label: "Lokales Vision-/OCR-Modell", capabilities: ["ocr"], estimatedVramGb: 6, contextWindow: 16384, preferredConcurrency: 1 },
  { id: "visual-scene-local", label: "Lokales Szenenmodell", capabilities: ["visualization"], estimatedVramGb: 8, contextWindow: 32768, preferredConcurrency: 1 },
];

export function buildMultiAgentPlan(tasks: AgentTask[], models: LocalModelProfile[] = DEFAULT_LOCAL_MODELS, availableVramGb = 16): MultiAgentPlan {
  const assignments = tasks.map(task => {
    const candidates = models.filter(model => model.capabilities.includes(task.capability)).sort((a, b) => a.estimatedVramGb - b.estimatedVramGb);
    const selected = (task.preferredModel ? candidates.find(model => model.id === task.preferredModel) : undefined) ?? candidates[0] ?? models.find(model => model.capabilities.includes("review")) ?? models[0];
    return { taskId: task.id, modelId: selected?.id ?? "unassigned", reason: selected ? `${selected.label} deckt ${task.capability}` : "Kein passendes lokales Modell konfiguriert" };
  });
  const estimatedConcurrentVram = assignments.reduce((sum, assignment) => sum + (models.find(model => model.id === assignment.modelId)?.estimatedVramGb ?? 0), 0);
  const maxParallel = estimatedConcurrentVram <= availableVramGb ? Math.max(1, assignments.length) : 1;
  return { tasks, assignments, maxParallel, coordinationSteps: ["OCR und unabhängige Analyse zuerst parallel ausführen", "Konstruktionsplanung erst mit geprüften OCR-Ergebnissen fortsetzen", "Ergebnisse mit IDs und Quellen zusammenführen", "Review-Agent prüft Konflikte und erzeugt Rückfragen", "Keine automatische CAD-Ausführung ohne menschliche Freigabe"] };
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
