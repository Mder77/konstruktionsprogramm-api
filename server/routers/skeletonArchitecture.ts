import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { planSkeletonArchitecture } from "../services/skeletonArchitecture";

export const skeletonArchitectureRouter = router({
  plan: protectedProcedure
    .input(
      z.object({
        mainAssemblyName: z.string().min(1).max(255),
        constructionDescription: z.string().max(10000).optional(),
        modules: z.array(
          z.object({
            name: z.string().min(1).max(255),
            kind: z.enum(["environment", "subassembly", "repeatable_unit"]),
            quantity: z.number().int().positive().optional(),
            repeatable: z.boolean().optional(),
            description: z.string().max(2000).optional(),
            hasInterfaces: z.boolean().optional(),
            hasCustomGeometry: z.boolean().optional(),
            hasMultipleComponents: z.boolean().optional(),
          }),
        ).min(1),
      }),
    )
    .mutation(({ input }) => planSkeletonArchitecture(
      input.mainAssemblyName,
      input.modules,
      input.constructionDescription,
    )),
});
