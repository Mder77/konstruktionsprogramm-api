import { describe, expect, it } from "vitest";
import { buildMultiAgentPlan, executeMultiAgentPlan, type AgentTask } from "./multiAgentOrchestrator";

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
});
