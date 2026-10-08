import { describe, expect, it } from "vitest";
import { DEFAULT_REMOTE_WORK_QUEUE, enqueueRemoteJob, queueSummary, scheduleRemoteJobs, updateRemoteJob } from "./remoteWorkQueue";

describe("remote work queue", () => {
  const job = (id: string, userId: string, projectId: string, kind: "inventor" | "three_ds_max" = "inventor") => ({ jobId: id, userId, projectId, projectName: projectId, title: id, kind, priority: 1, requiredVramGb: 8, exclusiveProjectLock: true, createdAt: `2026-10-08T00:0${id.slice(-1)}:00.000Z`, inputManifest: `${id}.json`, approvalRequired: true });

  it("serves different users on free compatible workers", () => {
    let queue = { ...DEFAULT_REMOTE_WORK_QUEUE, workers: [{ workerId: "gpu-1", kind: "inventor" as const, vramGb: 16 }, { workerId: "gpu-2", kind: "inventor" as const, vramGb: 16 }] };
    queue = enqueueRemoteJob(queue, job("job-1", "user-a", "project-a"));
    queue = enqueueRemoteJob(queue, job("job-2", "user-b", "project-b"));
    queue = scheduleRemoteJobs(queue);
    expect(queue.jobs.filter(item => item.status === "running")).toHaveLength(2);
    expect(new Set(queue.jobs.filter(item => item.status === "running").map(item => item.userId)).size).toBe(2);
  });

  it("does not run two exclusive jobs in the same project at once", () => {
    let queue = { ...DEFAULT_REMOTE_WORK_QUEUE, workers: [{ workerId: "gpu-1", kind: "inventor" as const, vramGb: 16 }, { workerId: "gpu-2", kind: "inventor" as const, vramGb: 16 }] };
    queue = enqueueRemoteJob(queue, job("job-1", "user-a", "same-project"));
    queue = enqueueRemoteJob(queue, job("job-2", "user-a", "same-project"));
    queue = scheduleRemoteJobs(queue);
    expect(queue.jobs.filter(item => item.status === "running")).toHaveLength(1);
    expect(queue.jobs.filter(item => item.status === "queued")).toHaveLength(1);
  });

  it("releases a worker when a job waits or completes", () => {
    let queue = { ...DEFAULT_REMOTE_WORK_QUEUE, workers: [{ workerId: "gpu-1", kind: "inventor" as const, vramGb: 16 }] };
    queue = enqueueRemoteJob(queue, job("job-1", "user-a", "project-a"));
    queue = scheduleRemoteJobs(queue);
    queue = updateRemoteJob(queue, "job-1", "waiting_approval", "menschliche Freigabe erforderlich");
    expect(queue.workers[0]?.busyJobId).toBeUndefined();
    expect(queueSummary(queue).waiting).toBe(1);
  });
});
