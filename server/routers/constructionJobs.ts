import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { approveConstructionJob, claimConstructionJob, createConstructionJob, finishConstructionJob, getConstructionJob, getProjectAccess, listConstructionJobs, listProjectMembers, recoverExpiredConstructionJobs, upsertProjectMember } from "../db";
import { adminProcedure, protectedProcedure, router } from "../_core/trpc";

const roleRank = { viewer: 1, operator: 2, reviewer: 3, owner: 4 } as const;
async function requireProjectRole(projectId: number, userId: number, minimum: keyof typeof roleRank) {
  const role = await getProjectAccess(projectId, userId);
  if (!role || roleRank[role] < roleRank[minimum]) throw new TRPCError({ code: "FORBIDDEN", message: "Keine ausreichende Projektberechtigung." });
  return role;
}
const jobKind = z.enum(["inventor", "three_ds_max", "ocr", "audio", "generic"]);
const jobStatus = z.enum(["queued", "waiting_approval", "approved", "running", "waiting_input", "completed", "failed", "cancelled"]);
export const constructionJobsRouter = router({
  list: protectedProcedure.input(z.object({ projectId: z.number().int().positive() })).query(async ({ input, ctx }) => { await requireProjectRole(input.projectId, ctx.user.id, "viewer"); return listConstructionJobs(input.projectId); }),
  members: protectedProcedure.input(z.object({ projectId: z.number().int().positive() })).query(async ({ input, ctx }) => { await requireProjectRole(input.projectId, ctx.user.id, "viewer"); return listProjectMembers(input.projectId); }),
  addMember: protectedProcedure.input(z.object({ projectId: z.number().int().positive(), userId: z.number().int().positive(), role: z.enum(["viewer", "operator", "reviewer", "owner"]) })).mutation(async ({ input, ctx }) => { await requireProjectRole(input.projectId, ctx.user.id, "owner"); return upsertProjectMember(input); }),
  enqueue: protectedProcedure.input(z.object({ projectId: z.number().int().positive(), title: z.string().min(1).max(255), workerKind: jobKind, priority: z.number().int().min(0).max(100).default(1), requiredVramGb: z.number().int().min(0).max(512).default(0), exclusiveProjectLock: z.boolean().default(true), approvalRequired: z.boolean().default(true), inputManifest: z.string().min(2).max(200000) })).mutation(async ({ input, ctx }) => { await requireProjectRole(input.projectId, ctx.user.id, "operator"); return createConstructionJob({ ...input, createdBy: ctx.user.id }, ctx.user.id); }),
  approve: protectedProcedure.input(z.object({ jobId: z.number().int().positive() })).mutation(async ({ input, ctx }) => { const job = await getConstructionJob(input.jobId); if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Auftrag nicht gefunden." }); await requireProjectRole(job.projectId, ctx.user.id, "reviewer"); return approveConstructionJob(input.jobId, ctx.user.id); }),
  claim: adminProcedure.input(z.object({ jobId: z.number().int().positive(), workerId: z.string().min(1).max(128), leaseSeconds: z.number().int().min(30).max(86400).default(900) })).mutation(async ({ input }) => { await recoverExpiredConstructionJobs(); return claimConstructionJob(input.jobId, input.workerId, input.leaseSeconds); }),
  finish: adminProcedure.input(z.object({ jobId: z.number().int().positive(), status: z.enum(["completed", "failed", "waiting_input", "waiting_approval"]), detail: z.string().min(1).max(10000) })).mutation(({ input }) => finishConstructionJob(input.jobId, input.status, input.detail)),
  recover: adminProcedure.mutation(() => recoverExpiredConstructionJobs()),
  status: protectedProcedure.input(z.object({ jobId: z.number().int().positive() })).query(async ({ input, ctx }) => { const job = await getConstructionJob(input.jobId); if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Auftrag nicht gefunden." }); await requireProjectRole(job.projectId, ctx.user.id, "viewer"); return { job, allowedStatuses: jobStatus.options }; }),
});
