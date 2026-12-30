CREATE TABLE `reports` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`user_id` integer NOT NULL,
	`programme_id` integer NOT NULL,
	`sub_unit` text NOT NULL,
	`report_data` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT `fk_reports_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`),
	CONSTRAINT `fk_reports_programme_id_programmes_id_fk` FOREIGN KEY (`programme_id`) REFERENCES `programmes`(`id`),
	CONSTRAINT `rpt_user_programme_subunit` UNIQUE(`user_id`,`programme_id`,`sub_unit`),
	CONSTRAINT "sub_unit_check" CHECK("sub_unit" IN ('general', 'facility_inspection_and_sanitation', 'media', 'technical', 'choir', 'protocol', 'ushers', 'security', 'welfare', 'children_ministry', 'time_compliance'))
);
--> statement-breakpoint
ALTER TABLE `users` RENAME COLUMN `password` TO `passwordHash`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_programmes` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`title` text NOT NULL,
	`date` text NOT NULL,
	`start_time` text,
	`end_time` text,
	`created_by` integer NOT NULL,
	`programme_schedule` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT `fk_programmes_created_by_users_id_fk` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`),
	CONSTRAINT "programmes_date_format" CHECK(date IS date(date))
);
--> statement-breakpoint
INSERT INTO `__new_programmes`(`id`, `title`, `date`, `created_by`, `created_at`, `updated_at`) SELECT `id`, `title`, `date`, `created_by`, `created_at`, `updated_at` FROM `programmes`;--> statement-breakpoint
DROP TABLE `programmes`;--> statement-breakpoint
ALTER TABLE `__new_programmes` RENAME TO `programmes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`passwordHash` text NOT NULL,
	`email` text NOT NULL UNIQUE,
	`is_super` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`(`id`, `name`, `passwordHash`, `email`, `is_super`, `created_at`, `updated_at`) SELECT `id`, `name`, `passwordHash`, `email`, `is_super`, `created_at`, `updated_at` FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX IF EXISTS `name_idx`;--> statement-breakpoint
DROP INDEX IF EXISTS `email_idx`;--> statement-breakpoint
CREATE UNIQUE INDEX `programmes_title_date_uq` ON `programmes` (`title`,`date`);--> statement-breakpoint
CREATE UNIQUE INDEX `programme_date_uq` ON `programmes` (`date`);--> statement-breakpoint
CREATE INDEX `rpt_programme_idx` ON `reports` (`programme_id`);