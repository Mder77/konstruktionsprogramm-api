import { z } from "zod";
import {
  createProject,
  getProject,
  listParameters,
  listProjectFiles,
  listProjects,
  upsertParameter,
} from "../db";
import { protectedProcedure, router } from "../_core/trpc";

const storageProfile = z.enum(["local", "company_server", "web_server"]);

export const projectsRouter = router({
  list: protectedProcedure.query(() => listProjects()),

  get: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .query(({ input }) => getProject(input.id)),

  create: protectedProcedure
    .input(
      z.object({
        projectNumber: z.string().min(1).max(32),
        name: z.string().min(1).max(255),
        description: z.string().max(10000).optional(),
        storageProfile: storageProfile.default("company_server"),
        storagePath: z.string().max(2000).optional(),
      }),
    )
    .mutation(({ input, ctx }) =>
      createProject({ ...input, createdBy: ctx.user.id }),
    ),

  files: protectedProcedure
    .input(z.object({ projectId: z.number().int().positive() }))
    .query(({ input }) => listProjectFiles(input.projectId)),

  parameters: protectedProcedure
    .input(z.object({ projectId: z.number().int().positive() }))
    .query(({ input }) => listParameters(input.projectId)),

  upsertParameter: protectedProcedure
    .input(
      z.object({
        projectId: z.number().int().positive(),
        parameterId: z.string().min(1).max(128),
        displayName: z.string().min(1).max(255),
        valueText: z.string().max(10000).nullable().optional(),
        numericValue: z.string().max(64).nullable().optional(),
        unit: z.string().max(32).nullable().optional(),
        direction: z.enum(["excel_to_cad", "cad_to_excel", "bidirectional"]).default("excel_to_cad"),
        source: z.enum(["user", "excel", "calculation", "cad"]).default("user"),
        cadTarget: z.string().max(255).nullable().optional(),
        excelSheet: z.string().max(128).default("Uebergabe"),
        excelKey: z.string().max(128).nullable().optional(),
        status: z.enum(["draft", "confirmed", "calculated", "approved"]).default("draft"),
      }),
    )
    .mutation(({ input }) => upsertParameter(input)),
});
