import { describe, expect, it } from "vitest";
import { buildMultiAgentPlan, createParallelConstructionTasks, executeMultiAgentPlan, hardwareFromGpus, type AgentTask } from "./multiAgentOrchestrator";

describe("multi-agent orchestrator", () => {
  const tasks: AgentTask[] = [
    { id: "ocr-1", capability: "ocr", prompt: "Analysiere Zeichnung", inputFiles: ["altbestand.pdf"], status: "queued" },
    { id: "cad-1", capability: "construction", prompt: "Plane Skeleton", inputFiles: [], status: "queued" },
  ];

  it("assigns specialized local models to independent tasks", () => {
    const plan = buildMultiAgentPlan(tasks, undefined, 24);
    expect(plan.assignments.find(item => item.taskId === "ocr-1")?.modelId).toBe("vision-ocr-local");
    expect(plan.assignments.find(item => item.taskId === "cad-1")?.modelId).toBe("qwen3:14b");
    expect(plan.maxParallel).toBe(2);
  });

  it("serializes work when the estimated models exceed available VRAM", () => {
    const plan = buildMultiAgentPlan(tasks, undefined, 12);
    expect(plan.maxParallel).toBe(1);
  });

  it("returns results in task order and isolates agent failures", async () => {
    const plan = buildMultiAgentPlan(tasks, undefined, 24);
    const results = await executeMultiAgentPlan(plan, async task => {
      if (task.id === "ocr-1") throw new Error("OCR test failure");
      return { accepted: true };
    });
    expect(results.map(result => result.taskId)).toEqual(["ocr-1", "cad-1"]);
    expect(results[0]?.status).toBe("failed");
    expect(results[1]?.status).toBe("completed");
  });

  it("supports two different GPUs without requiring a fixed model of hardware", () => {
    const hardware = hardwareFromGpus([{ id: "a", name: "RTX 3090", vendor: "nvidia", vramGb: 24, detected: true }, { id: "b", name: "RTX 4000", vendor: "nvidia", vramGb: 16, detected: true }]);
    const plan = buildMultiAgentPlan(tasks, undefined, hardware);
    expect(plan.hardware.gpus).toHaveLength(2);
    expect(plan.assignments.every(assignment => assignment.gpuId)).toBe(true);
  });

  it("falls back safely when the GPU is unknown or too small", () => {
    const hardware = hardwareFromGpus([{ id: "unknown", name: "Unbekannt", vendor: "unknown", vramGb: 4, detected: false }], 64);
    const plan = buildMultiAgentPlan(tasks, undefined, hardware);
    expect(plan.hardware.source).toBe("manual_configuration");
    expect(plan.assignments.some(assignment => assignment.gpuId === undefined)).toBe(true);
    expect(plan.coordinationSteps[0]).toContain("GPU-Inventar");
  });

  it("creates isolated construction workspaces for several subassemblies", () => {
    const constructionTasks = createParallelConstructionTasks([{ id: "frame", name: "Rahmen", prompt: "Rahmen konstruieren" }, { id: "steering", name: "Lenkung", prompt: "Lenkung konstruieren" }]);
    const plan = buildMultiAgentPlan(constructionTasks, undefined, hardwareFromGpus([{ id: "a", name: "RTX A", vendor: "nvidia", vramGb: 16, detected: true }, { id: "b", name: "RTX B", vendor: "nvidia", vramGb: 16, detected: true }]));
    expect(new Set(plan.assignments.map(assignment => assignment.workspaceId)).size).toBe(2);
    expect(plan.assignments.every(assignment => assignment.executionMode === "parallel")).toBe(true);
  });
});
