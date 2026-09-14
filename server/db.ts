import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  copyJournalItems,
  copyJournals,
  InsertProductParameter,
  InsertProject,
  InsertUser,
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
