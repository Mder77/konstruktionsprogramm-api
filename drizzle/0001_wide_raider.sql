CREATE TABLE `copyJournalItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`journalId` int NOT NULL,
	`sourceFileId` int,
	`sourceFileName` varchar(255) NOT NULL,
	`sourceRelativePath` text NOT NULL,
	`targetFileNumber` varchar(8),
	`targetFileName` varchar(255) NOT NULL,
	`targetRelativePath` text NOT NULL,
	`fileType` enum('assembly','part','skeleton','drawing','excel','ilogic','document','standard_part','manufacturer_part') NOT NULL,
	`action` enum('copy','reuse','external','new_variant') NOT NULL DEFAULT 'copy',
	`referenceStatus` enum('pending','valid','warning','error') NOT NULL DEFAULT 'pending',
	`validationMessage` text,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `copyJournalItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `copyJournals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceProjectId` int NOT NULL,
	`targetProjectId` int,
	`targetName` varchar(255) NOT NULL,
	`copyMode` enum('independent','reuse_standards') NOT NULL DEFAULT 'independent',
	`status` enum('draft','ready','approved','running','completed','failed') NOT NULL DEFAULT 'draft',
	`summaryJson` text,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `copyJournals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `productParameters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`parameterId` varchar(128) NOT NULL,
	`displayName` varchar(255) NOT NULL,
	`valueText` text,
	`numericValue` decimal(18,6),
	`unit` varchar(32),
	`direction` enum('excel_to_cad','cad_to_excel','bidirectional') NOT NULL DEFAULT 'excel_to_cad',
	`source` enum('user','excel','calculation','cad') NOT NULL DEFAULT 'user',
	`cadTarget` varchar(255),
	`excelSheet` varchar(128) DEFAULT 'Uebergabe',
	`excelKey` varchar(128),
	`status` enum('draft','confirmed','calculated','approved') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `productParameters_id` PRIMARY KEY(`id`),
	CONSTRAINT `product_parameters_project_key_uq` UNIQUE(`projectId`,`parameterId`)
);
--> statement-breakpoint
CREATE TABLE `projectFiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`fileNumber` varchar(8),
	`fileName` varchar(255) NOT NULL,
	`relativePath` text NOT NULL,
	`fileType` enum('assembly','part','skeleton','drawing','excel','ilogic','document','standard_part','manufacturer_part') NOT NULL,
	`copyMode` enum('copy','reuse','external','new_variant') NOT NULL DEFAULT 'copy',
	`sourceFileId` int,
	`isStandardPart` boolean NOT NULL DEFAULT false,
	`metadataJson` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projectFiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `project_files_file_number_uq` UNIQUE(`fileNumber`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectNumber` varchar(32) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`storageProfile` enum('local','company_server','web_server') NOT NULL DEFAULT 'company_server',
	`storagePath` text,
	`status` enum('draft','active','archived') NOT NULL DEFAULT 'draft',
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`),
	CONSTRAINT `projects_projectNumber_unique` UNIQUE(`projectNumber`)
);
--> statement-breakpoint
ALTER TABLE `copyJournalItems` ADD CONSTRAINT `copyJournalItems_journalId_copyJournals_id_fk` FOREIGN KEY (`journalId`) REFERENCES `copyJournals`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `copyJournalItems` ADD CONSTRAINT `copyJournalItems_sourceFileId_projectFiles_id_fk` FOREIGN KEY (`sourceFileId`) REFERENCES `projectFiles`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `copyJournals` ADD CONSTRAINT `copyJournals_sourceProjectId_projects_id_fk` FOREIGN KEY (`sourceProjectId`) REFERENCES `projects`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `copyJournals` ADD CONSTRAINT `copyJournals_targetProjectId_projects_id_fk` FOREIGN KEY (`targetProjectId`) REFERENCES `projects`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `copyJournals` ADD CONSTRAINT `copyJournals_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `productParameters` ADD CONSTRAINT `productParameters_projectId_projects_id_fk` FOREIGN KEY (`projectId`) REFERENCES `projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `projectFiles` ADD CONSTRAINT `projectFiles_projectId_projects_id_fk` FOREIGN KEY (`projectId`) REFERENCES `projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `projects` ADD CONSTRAINT `projects_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `copy_journal_items_journal_idx` ON `copyJournalItems` (`journalId`);--> statement-breakpoint
CREATE INDEX `copy_journals_source_idx` ON `copyJournals` (`sourceProjectId`);--> statement-breakpoint
CREATE INDEX `product_parameters_project_idx` ON `productParameters` (`projectId`);--> statement-breakpoint
CREATE INDEX `project_files_project_idx` ON `projectFiles` (`projectId`);--> statement-breakpoint
CREATE INDEX `projects_status_idx` ON `projects` (`status`);