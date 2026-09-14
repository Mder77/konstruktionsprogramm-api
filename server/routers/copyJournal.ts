import { z } from "zod";
import {
  createCopyJournal,
  getCopyJournal,
  updateCopyJournal,
  updateCopyJournalItem,
} from "../db";
import { protectedProcedure, router } from "../_core/trpc";
import { buildCopyPlan, CopyFileType, validateCopyPlan } from "../services/copyPlan";

const fileType = z.enum([
  "assembly",
  "part",
  "skeleton",
  "drawing",
  "excel",
  "ilogic",
  "document",
  "standard_part",
  "manufacturer_part",
]);

const copyAction = z.enum(["copy", "reuse", "external", "new_variant"]);

export const copyJournalRouter = router({
  preview: protectedProcedure
    .input(
      z.object({
        sourceProjectId: z.number().int().positive(),
        targetName: z.string().min(1).max(255),
        copyMode: z.enum(["independent", "reuse_standards"]).default("independent"),
        items: z.array(
          z.object({
            sourceFileId: z.number().int().positive().optional(),
            sourceFileName: z.string().min(1).max(255),
            sourceRelativePath: z.string().min(1).max(2000),
            fileType,
            isStandardPart: z.boolean().default(false),
            action: copyAction.optional(),
          }),
        ).min(1),
      }),
    )
    .mutation(({ input, ctx }) => {
      const plan = buildCopyPlan(input.items, input.targetName, input.copyMode);
      const journalItems = plan.map(item => ({
        ...item,
        fileType: item.fileType as CopyFileType,
        journalId: 0,
      }));
      return createCopyJournal(
        {
          sourceProjectId: input.sourceProjectId,
          targetName: input.targetName,
          copyMode: input.copyMode,
          status: "draft",
          summaryJson: JSON.stringify({ generatedBy: "api", itemCount: plan.length }),
          createdBy: ctx.user.id,
        },
        journalItems,
      );
    }),

  get: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .query(({ input }) => getCopyJournal(input.id)),

  updateItem: protectedProcedure
    .input(
      z.object({
        itemId: z.number().int().positive(),
        targetFileName: z.string().min(1).max(255).optional(),
        targetFileNumber: z.string().regex(/^\d{8}$/).nullable().optional(),
        action: copyAction.optional(),
        targetRelativePath: z.string().min(1).max(2000).optional(),
      }),
    )
    .mutation(({ input }) => {
      const { itemId, ...patch } = input;
      return updateCopyJournalItem(itemId, patch);
    }),

  approve: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const journal = await getCopyJournal(input.id);
      if (!journal) throw new Error("COPY_JOURNAL_NOT_FOUND");
      const validation = validateCopyPlan(journal.items);
      if (!validation.valid) {
        await updateCopyJournal(input.id, {
          status: "draft",
          summaryJson: JSON.stringify({ errors: validation.errors }),
        });
        throw new Error(`COPY_JOURNAL_INVALID: ${validation.errors.join(" | ")}`);
      }
      return updateCopyJournal(input.id, {
        status: "approved",
        summaryJson: JSON.stringify({ validated: true, itemCount: journal.items.length }),
      });
    }),
});
