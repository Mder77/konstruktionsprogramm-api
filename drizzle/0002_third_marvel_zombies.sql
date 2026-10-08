CREATE TABLE `constructionJobEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobId` int NOT NULL,
	`actorUserId` int,
	`eventType` varchar(64) NOT NULL,
	`detail` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `constructionJobEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `constructionJobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`createdBy` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`workerKind` enum('inventor','three_ds_max','ocr','audio','generic') NOT NULL,
	`status` enum('queued','running','waiting_input','waiting_approval','completed','failed','cancelled') NOT NULL DEFAULT 'queued',
	`priority` int NOT NULL DEFAULT 1,
	`requiredVramGb` int NOT NULL DEFAULT 0,
	`exclusiveProjectLock` boolean NOT NULL DEFAULT true,
	`approvalRequired` boolean NOT NULL DEFAULT true,
	`inputManifest` text NOT NULL,
	`outputManifest` text,
	`errorMessage` text,
	`leaseWorkerId` varchar(128),
	`leaseExpiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `constructionJobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projectMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('viewer','operator','reviewer','owner') NOT NULL DEFAULT 'viewer',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `projectMembers_id` PRIMARY KEY(`id`),
	CONSTRAINT `project_members_project_user_uq` UNIQUE(`projectId`,`userId`)
);
--> statement-breakpoint
ALTER TABLE `constructionJobEvents` ADD CONSTRAINT `constructionJobEvents_jobId_constructionJobs_id_fk` FOREIGN KEY (`jobId`) REFERENCES `constructionJobs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `constructionJobEvents` ADD CONSTRAINT `constructionJobEvents_actorUserId_users_id_fk` FOREIGN KEY (`actorUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `constructionJobs` ADD CONSTRAINT `constructionJobs_projectId_projects_id_fk` FOREIGN KEY (`projectId`) REFERENCES `projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `constructionJobs` ADD CONSTRAINT `constructionJobs_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `projectMembers` ADD CONSTRAINT `projectMembers_projectId_projects_id_fk` FOREIGN KEY (`projectId`) REFERENCES `projects`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `projectMembers` ADD CONSTRAINT `projectMembers_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `construction_job_events_job_idx` ON `constructionJobEvents` (`jobId`);--> statement-breakpoint
CREATE INDEX `construction_jobs_project_idx` ON `constructionJobs` (`projectId`);--> statement-breakpoint
CREATE INDEX `construction_jobs_status_idx` ON `constructionJobs` (`status`);--> statement-breakpoint
CREATE INDEX `construction_jobs_created_by_idx` ON `constructionJobs` (`createdBy`);--> statement-breakpoint
CREATE INDEX `project_members_user_idx` ON `projectMembers` (`userId`);