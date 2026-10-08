import { and, desc, eq, inArray, isNull, lt, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  copyJournalItems,
  copyJournals,
  constructionJobEvents,
  constructionJobs,
  InsertProductParameter,
  InsertProject,
  InsertUser,
  projectMembers,
  productParameters,
  projectFiles,
  projects,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

function requireDb() {
  if (!_db) throw new Error("DATABASE_UNAVAILABLE");
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  values.lastSignedIn ??= new Date();
  updateSet.lastSignedIn ??= new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listProjects() {
  const db = requireDb();
  return db.select().from(projects).orderBy(desc(projects.updatedAt));
}

export async function getProject(id: number) {
  const db = requireDb();
  const result = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return result[0];
}

export async function createProject(input: InsertProject) {
  const db = requireDb();
  const result = await db.insert(projects).values(input);
  const id = Number(result[0].insertId);
  return getProject(id);
}

export async function listProjectFiles(projectId: number) {
  const db = requireDb();
  return db.select().from(projectFiles).where(eq(projectFiles.projectId, projectId));
}

export async function listParameters(projectId: number) {
  const db = requireDb();
  return db
    .select()
    .from(productParameters)
    .where(eq(productParameters.projectId, projectId))
    .orderBy(productParameters.parameterId);
}

export async function upsertParameter(input: InsertProductParameter) {
  const db = requireDb();
  const existing = await db
    .select()
    .from(productParameters)
    .where(
      and(
        eq(productParameters.projectId, input.projectId),
        eq(productParameters.parameterId, input.parameterId),
      ),
    )
    .limit(1);

  if (existing[0]) {
    await db
      .update(productParameters)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(productParameters.id, existing[0].id));
    const updated = await db
      .select()
      .from(productParameters)
      .where(eq(productParameters.id, existing[0].id))
      .limit(1);
    return updated[0];
  }

  const result = await db.insert(productParameters).values(input);
  const id = Number(result[0].insertId);
  const created = await db
    .select()
    .from(productParameters)
    .where(eq(productParameters.id, id))
    .limit(1);
  return created[0];
}

export async function createCopyJournal(input: typeof copyJournals.$inferInsert, items: Array<typeof copyJournalItems.$inferInsert>) {
  const db = requireDb();
  const result = await db.insert(copyJournals).values(input);
  const journalId = Number(result[0].insertId);
  if (items.length) {
    await db.insert(copyJournalItems).values(items.map(item => ({ ...item, journalId })));
  }
  return getCopyJournal(journalId);
}

export async function getCopyJournal(id: number) {
  const db = requireDb();
  const journal = await db.select().from(copyJournals).where(eq(copyJournals.id, id)).limit(1);
  if (!journal[0]) return undefined;
  const items = await db
    .select()
    .from(copyJournalItems)
    .where(eq(copyJournalItems.journalId, id))
    .orderBy(copyJournalItems.sortOrder);
  return { ...journal[0], items };
}

export async function updateCopyJournalItem(
  itemId: number,
  patch: Partial<typeof copyJournalItems.$inferInsert>,
) {
  const db = requireDb();
  await db.update(copyJournalItems).set({ ...patch, updatedAt: new Date() }).where(eq(copyJournalItems.id, itemId));
  const result = await db.select().from(copyJournalItems).where(eq(copyJournalItems.id, itemId)).limit(1);
  return result[0];
}

export async function updateCopyJournal(id: number, patch: Partial<typeof copyJournals.$inferInsert>) {
  const db = requireDb();
  await db.update(copyJournals).set({ ...patch, updatedAt: new Date() }).where(eq(copyJournals.id, id));
  return getCopyJournal(id);
}

export async function getProjectAccess(projectId: number, userId: number) {
  const db = requireDb();
  const project = await db.select({ id: projects.id, createdBy: projects.createdBy }).from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!project[0]) return undefined;
  if (project[0].createdBy === userId) return "owner" as const;
  const member = await db.select({ role: projectMembers.role }).from(projectMembers).where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId))).limit(1);
  return member[0]?.role;
}

export async function listProjectMembers(projectId: number) {
  const db = requireDb();
  return db.select({ id: projectMembers.id, projectId: projectMembers.projectId, userId: projectMembers.userId, role: projectMembers.role, createdAt: projectMembers.createdAt, userName: users.name, userEmail: users.email }).from(projectMembers).leftJoin(users, eq(users.id, projectMembers.userId)).where(eq(projectMembers.projectId, projectId));
}

export async function upsertProjectMember(input: typeof projectMembers.$inferInsert) {
  const db = requireDb();
  const existing = await db.select().from(projectMembers).where(and(eq(projectMembers.projectId, input.projectId), eq(projectMembers.userId, input.userId))).limit(1);
  if (existing[0]) {
    await db.update(projectMembers).set({ role: input.role }).where(eq(projectMembers.id, existing[0].id));
    return (await db.select().from(projectMembers).where(eq(projectMembers.id, existing[0].id)).limit(1))[0];
  }
  const result = await db.insert(projectMembers).values(input);
  return (await db.select().from(projectMembers).where(eq(projectMembers.id, Number(result[0].insertId))).limit(1))[0];
}

export async function listConstructionJobs(projectId: number) {
  const db = requireDb();
  return db.select().from(constructionJobs).where(eq(constructionJobs.projectId, projectId)).orderBy(desc(constructionJobs.createdAt));
}

export async function createConstructionJob(input: typeof constructionJobs.$inferInsert, actorUserId: number) {
  const db = requireDb();
  const result = await db.insert(constructionJobs).values(input);
  const id = Number(result[0].insertId);
  await db.insert(constructionJobEvents).values({ jobId: id, actorUserId, eventType: "queued", detail: "Auftrag eingereiht" });
  return (await db.select().from(constructionJobs).where(eq(constructionJobs.id, id)).limit(1))[0];
}

export async function getConstructionJob(id: number) {
  const db = requireDb();
  return (await db.select().from(constructionJobs).where(eq(constructionJobs.id, id)).limit(1))[0];
}

export async function approveConstructionJob(id: number, actorUserId: number) {
  const db = requireDb();
  await db.update(constructionJobs).set({ status: "approved", updatedAt: new Date() }).where(and(eq(constructionJobs.id, id), inArray(constructionJobs.status, ["queued", "waiting_approval"])));
  await db.insert(constructionJobEvents).values({ jobId: id, actorUserId, eventType: "approved", detail: "Menschliche Freigabe erteilt" });
  return getConstructionJob(id);
}

export async function recoverExpiredConstructionJobs(now = new Date()) {
  const db = requireDb();
  const expired = await db.select({ id: constructionJobs.id }).from(constructionJobs).where(and(eq(constructionJobs.status, "running"), lt(constructionJobs.leaseExpiresAt, now)));
  if (expired.length) {
    await db.update(constructionJobs).set({ status: "approved", leaseWorkerId: null, leaseExpiresAt: null, updatedAt: now }).where(inArray(constructionJobs.id, expired.map(item => item.id)));
    await db.insert(constructionJobEvents).values(expired.map(item => ({ jobId: item.id, eventType: "lease_recovered", detail: "Worker-Lease abgelaufen; Auftrag wieder freigegeben" })));
  }
  return expired.length;
}

export async function claimConstructionJob(id: number, workerId: string, leaseSeconds: number, now = new Date()) {
  const db = requireDb();
  const expires = new Date(now.getTime() + leaseSeconds * 1000);
  await db.update(constructionJobs).set({ status: "running", leaseWorkerId: workerId, leaseExpiresAt: expires, updatedAt: now }).where(and(eq(constructionJobs.id, id), eq(constructionJobs.status, "approved"), or(isNull(constructionJobs.leaseWorkerId), lt(constructionJobs.leaseExpiresAt, now))));
  await db.insert(constructionJobEvents).values({ jobId: id, eventType: "claimed", detail: `Worker ${workerId} hat den Auftrag übernommen` });
  return getConstructionJob(id);
}

export async function finishConstructionJob(id: number, status: "completed" | "failed" | "waiting_input" | "waiting_approval", detail: string, actorUserId?: number) {
  const db = requireDb();
  await db.update(constructionJobs).set({ status, leaseWorkerId: null, leaseExpiresAt: null, updatedAt: new Date(), errorMessage: status === "failed" ? detail : null }).where(eq(constructionJobs.id, id));
  await db.insert(constructionJobEvents).values({ jobId: id, actorUserId, eventType: status, detail });
  return getConstructionJob(id);
}
