import {
  boolean,
  decimal,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/** Core user table backing Manus auth. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const projects = mysqlTable(
  "projects",
  {
    id: int("id").autoincrement().primaryKey(),
    projectNumber: varchar("projectNumber", { length: 32 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    storageProfile: mysqlEnum("storageProfile", [
      "local",
      "company_server",
      "web_server",
    ])
      .default("company_server")
      .notNull(),
    storagePath: text("storagePath"),
    status: mysqlEnum("status", ["draft", "active", "archived"])
      .default("draft")
      .notNull(),
    createdBy: int("createdBy").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [index("projects_status_idx").on(table.status)],
);

export const projectFiles = mysqlTable(
  "projectFiles",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("projectId")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    fileNumber: varchar("fileNumber", { length: 8 }),
    fileName: varchar("fileName", { length: 255 }).notNull(),
    relativePath: text("relativePath").notNull(),
    fileType: mysqlEnum("fileType", [
      "assembly",
      "part",
      "skeleton",
      "drawing",
      "excel",
      "ilogic",
      "document",
      "standard_part",
      "manufacturer_part",
    ]).notNull(),
    copyMode: mysqlEnum("copyMode", ["copy", "reuse", "external", "new_variant"])
      .default("copy")
      .notNull(),
    sourceFileId: int("sourceFileId"),
    isStandardPart: boolean("isStandardPart").default(false).notNull(),
    metadataJson: text("metadataJson"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    index("project_files_project_idx").on(table.projectId),
    uniqueIndex("project_files_file_number_uq").on(table.fileNumber),
  ],
);

export const productParameters = mysqlTable(
  "productParameters",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("projectId")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    parameterId: varchar("parameterId", { length: 128 }).notNull(),
    displayName: varchar("displayName", { length: 255 }).notNull(),
    valueText: text("valueText"),
    numericValue: decimal("numericValue", { precision: 18, scale: 6 }),
    unit: varchar("unit", { length: 32 }),
    direction: mysqlEnum("direction", ["excel_to_cad", "cad_to_excel", "bidirectional"])
      .default("excel_to_cad")
      .notNull(),
    source: mysqlEnum("source", ["user", "excel", "calculation", "cad"])
      .default("user")
      .notNull(),
    cadTarget: varchar("cadTarget", { length: 255 }),
    excelSheet: varchar("excelSheet", { length: 128 }).default("Uebergabe"),
    excelKey: varchar("excelKey", { length: 128 }),
    status: mysqlEnum("status", ["draft", "confirmed", "calculated", "approved"])
      .default("draft")
      .notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    index("product_parameters_project_idx").on(table.projectId),
    uniqueIndex("product_parameters_project_key_uq").on(table.projectId, table.parameterId),
  ],
);

export const copyJournals = mysqlTable(
  "copyJournals",
  {
    id: int("id").autoincrement().primaryKey(),
    sourceProjectId: int("sourceProjectId")
      .notNull()
      .references(() => projects.id, { onDelete: "restrict" }),
    targetProjectId: int("targetProjectId").references(() => projects.id, {
      onDelete: "set null",
    }),
    targetName: varchar("targetName", { length: 255 }).notNull(),
    copyMode: mysqlEnum("copyMode", ["independent", "reuse_standards"])
      .default("independent")
      .notNull(),
    status: mysqlEnum("status", ["draft", "ready", "approved", "running", "completed", "failed"])
      .default("draft")
      .notNull(),
    summaryJson: text("summaryJson"),
    createdBy: int("createdBy").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [index("copy_journals_source_idx").on(table.sourceProjectId)],
);

export const copyJournalItems = mysqlTable(
  "copyJournalItems",
  {
    id: int("id").autoincrement().primaryKey(),
    journalId: int("journalId")
      .notNull()
      .references(() => copyJournals.id, { onDelete: "cascade" }),
    sourceFileId: int("sourceFileId").references(() => projectFiles.id, {
      onDelete: "set null",
    }),
    sourceFileName: varchar("sourceFileName", { length: 255 }).notNull(),
    sourceRelativePath: text("sourceRelativePath").notNull(),
    targetFileNumber: varchar("targetFileNumber", { length: 8 }),
    targetFileName: varchar("targetFileName", { length: 255 }).notNull(),
    targetRelativePath: text("targetRelativePath").notNull(),
    fileType: mysqlEnum("fileType", [
      "assembly",
      "part",
      "skeleton",
      "drawing",
      "excel",
      "ilogic",
      "document",
      "standard_part",
      "manufacturer_part",
    ]).notNull(),
    action: mysqlEnum("action", ["copy", "reuse", "external", "new_variant"])
      .default("copy")
      .notNull(),
    referenceStatus: mysqlEnum("referenceStatus", ["pending", "valid", "warning", "error"])
      .default("pending")
      .notNull(),
    validationMessage: text("validationMessage"),
    sortOrder: int("sortOrder").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [index("copy_journal_items_journal_idx").on(table.journalId)],
);

export const projectMembers = mysqlTable(
  "projectMembers",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("projectId").notNull().references(() => projects.id, { onDelete: "cascade" }),
    userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
    role: mysqlEnum("role", ["viewer", "operator", "reviewer", "owner"]).default("viewer").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [uniqueIndex("project_members_project_user_uq").on(table.projectId, table.userId), index("project_members_user_idx").on(table.userId)],
);

export const constructionJobs = mysqlTable(
  "constructionJobs",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("projectId").notNull().references(() => projects.id, { onDelete: "cascade" }),
    createdBy: int("createdBy").notNull().references(() => users.id, { onDelete: "restrict" }),
    title: varchar("title", { length: 255 }).notNull(),
    workerKind: mysqlEnum("workerKind", ["inventor", "three_ds_max", "ocr", "audio", "generic"]).notNull(),
    status: mysqlEnum("status", ["queued", "waiting_approval", "approved", "running", "waiting_input", "completed", "failed", "cancelled"]).default("queued").notNull(),
    priority: int("priority").default(1).notNull(),
    requiredVramGb: int("requiredVramGb").default(0).notNull(),
    exclusiveProjectLock: boolean("exclusiveProjectLock").default(true).notNull(),
    approvalRequired: boolean("approvalRequired").default(true).notNull(),
    inputManifest: text("inputManifest").notNull(),
    outputManifest: text("outputManifest"),
    errorMessage: text("errorMessage"),
    leaseWorkerId: varchar("leaseWorkerId", { length: 128 }),
    leaseExpiresAt: timestamp("leaseExpiresAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [index("construction_jobs_project_idx").on(table.projectId), index("construction_jobs_status_idx").on(table.status), index("construction_jobs_created_by_idx").on(table.createdBy)],
);

export const constructionJobEvents = mysqlTable(
  "constructionJobEvents",
  {
    id: int("id").autoincrement().primaryKey(),
    jobId: int("jobId").notNull().references(() => constructionJobs.id, { onDelete: "cascade" }),
    actorUserId: int("actorUserId").references(() => users.id, { onDelete: "set null" }),
    eventType: varchar("eventType", { length: 64 }).notNull(),
    detail: text("detail").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("construction_job_events_job_idx").on(table.jobId)],
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;
export type ProjectFile = typeof projectFiles.$inferSelect;
export type InsertProjectFile = typeof projectFiles.$inferInsert;
export type ProductParameter = typeof productParameters.$inferSelect;
export type InsertProductParameter = typeof productParameters.$inferInsert;
export type CopyJournal = typeof copyJournals.$inferSelect;
export type CopyJournalItem = typeof copyJournalItems.$inferSelect;
export type ProjectMember = typeof projectMembers.$inferSelect;
export type InsertProjectMember = typeof projectMembers.$inferInsert;
export type ConstructionJob = typeof constructionJobs.$inferSelect;
export type InsertConstructionJob = typeof constructionJobs.$inferInsert;
export type ConstructionJobEvent = typeof constructionJobEvents.$inferSelect;
