import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { copyJournalRouter } from "./routers/copyJournal";
import { projectsRouter } from "./routers/projects";
import { skeletonArchitectureRouter } from "./routers/skeletonArchitecture";
import { visualizationExportRouter } from "./routers/visualizationExport";
import { constructionJobsRouter } from "./routers/constructionJobs";

export const appRouter = router({
  system: systemRouter,
  health: publicProcedure.query(() => ({
    ok: true,
    service: "konstruktionsprogramm-api",
    version: "0.3.0",
    capabilities: [
      "projects",
      "parameters",
      "copy_journal",
      "skeleton_architecture",
      "inventor_to_3dsmax_export",
    ],
  })),
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  projects: projectsRouter,
  copyJournal: copyJournalRouter,
  skeletonArchitecture: skeletonArchitectureRouter,
  visualizationExport: visualizationExportRouter,
  constructionJobs: constructionJobsRouter,
});

export type AppRouter = typeof appRouter;
