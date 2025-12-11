CREATE TABLE `admins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(255) NOT NULL,
	`password` varchar(255) NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `admins_id` PRIMARY KEY(`id`),
	CONSTRAINT `admins_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `file_uploads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`message_id` int,
	`original_name` varchar(255) NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`file_path` varchar(500) NOT NULL,
	`file_size` int NOT NULL,
	`mime_type` varchar(255) NOT NULL,
	`uploaded_by` int NOT NULL,
	`uploader_type` varchar(20) NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `file_uploads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
DROP TABLE `files`;--> statement-breakpoint
DROP TABLE `online_status`;--> statement-breakpoint
ALTER TABLE `users` DROP INDEX `users_username_unique`;--> statement-breakpoint
ALTER TABLE `users` DROP INDEX `users_email_unique`;--> statement-breakpoint
ALTER TABLE `vehicles` DROP INDEX `vehicles_vehicle_id_unique`;--> statement-breakpoint
ALTER TABLE `messages` MODIFY COLUMN `sender_id` int;--> statement-breakpoint
ALTER TABLE `messages` MODIFY COLUMN `sender_type` varchar(20) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `username` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `email` varchar(255);--> statement-breakpoint
ALTER TABLE `vehicles` MODIFY COLUMN `name` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `vehicles` MODIFY COLUMN `model` varchar(255);--> statement-breakpoint
ALTER TABLE `chats` ADD `title` varchar(255);--> statement-breakpoint
ALTER TABLE `chats` ADD `is_active` boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE `chats` ADD `last_message_at` timestamp;--> statement-breakpoint
ALTER TABLE `messages` ADD `metadata` json;--> statement-breakpoint
ALTER TABLE `messages` ADD `updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `users` ADD `gtrac_user_id` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `vehicles` ADD `gtrac_vehicle_id` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `vehicles` ADD `user_id` int NOT NULL;--> statement-breakpoint
ALTER TABLE `vehicles` ADD `plate_number` varchar(255);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_gtrac_user_id_unique` UNIQUE(`gtrac_user_id`);--> statement-breakpoint
ALTER TABLE `vehicles` ADD CONSTRAINT `vehicles_gtrac_vehicle_id_unique` UNIQUE(`gtrac_vehicle_id`);--> statement-breakpoint
ALTER TABLE `chats` DROP COLUMN `status`;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `password`;--> statement-breakpoint
ALTER TABLE `vehicles` DROP COLUMN `vehicle_id`;--> statement-breakpoint
ALTER TABLE `vehicles` DROP COLUMN `owner_id`;--> statement-breakpoint
ALTER TABLE `vehicles` DROP COLUMN `year`;