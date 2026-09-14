import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { buildVisualizationExportManifest } from "../services/visualizationExport";

export const visualizationExportRouter = router({
  createPlan: protectedProcedure
    .input(
      z.object({
        projectId: z.number().int().positive(),
        assemblyFileId: z.number().int().positive().optional(),
        assemblyPath: z.string().min(1).max(4000),
        assemblyName: z.string().min(1).max(255),
        inventorRevision: z.string().min(1).max(64),
        units: z.enum(["mm", "cm", "m"]).default("mm"),
        format: z.enum(["fbx", "step", "obj", "stl"]).default("fbx"),
        linkMode: z.enum(["linked", "frozen", "simplified"]).default("linked"),
        targetDirectory: z.string().min(1).max(4000),
        includeSubassemblies: z.boolean().default(true),
        includeMaterials: z.boolean().default(true),
        includePartNumbers: z.boolean().default(true),
        includeHiddenComponents: z.boolean().default(false),
        simplifyToleranceMm: z.number().positive().max(100).optional(),
      }),
    )
    .mutation(({ input }) =>
      buildVisualizationExportManifest({
        source: {
          projectId: input.projectId,
          assemblyFileId: input.assemblyFileId,
          assemblyPath: input.assemblyPath,
          assemblyName: input.assemblyName,
          inventorRevision: input.inventorRevision,
          units: input.units,
        },
        format: input.format,
        linkMode: input.linkMode,
        targetDirectory: input.targetDirectory,
        includeSubassemblies: input.includeSubassemblies,
        includeMaterials: input.includeMaterials,
        includePartNumbers: input.includePartNumbers,
        includeHiddenComponents: input.includeHiddenComponents,
        simplifyToleranceMm: input.simplifyToleranceMm,
      }),
    ),
});
