CREATE TABLE `ai_cache` (
	`id` text PRIMARY KEY NOT NULL,
	`request_hash` text NOT NULL,
	`request_type` text NOT NULL,
	`response` text NOT NULL,
	`created_at` text DEFAULT '(datetime(''now''))' NOT NULL,
	`expires_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ai_cache_request_hash_unique` ON `ai_cache` (`request_hash`);--> statement-breakpoint
CREATE TABLE `destinations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`region` text NOT NULL,
	`description` text NOT NULL,
	`category` text NOT NULL,
	`avg_budget_per_day` integer NOT NULL,
	`tags` text NOT NULL,
	`image_url` text,
	`latitude` real,
	`longitude` real,
	`created_at` text DEFAULT '(datetime(''now''))' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `plan_items` (
	`id` text PRIMARY KEY NOT NULL,
	`plan_id` text NOT NULL,
	`spot_id` text,
	`day_number` integer NOT NULL,
	`order_in_day` integer NOT NULL,
	`spot_name` text NOT NULL,
	`spot_type` text NOT NULL,
	`start_time` text,
	`end_time` text,
	`estimated_cost` integer,
	`transport_mode` text,
	`note` text,
	`created_at` text DEFAULT '(datetime(''now''))' NOT NULL,
	FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`spot_id`) REFERENCES `spots`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `plans` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`title` text NOT NULL,
	`destination_id` text,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`travelers` integer DEFAULT 2 NOT NULL,
	`total_budget` integer,
	`status` text DEFAULT 'draft' NOT NULL,
	`preferences` text,
	`created_at` text DEFAULT '(datetime(''now''))' NOT NULL,
	`updated_at` text DEFAULT '(datetime(''now''))' NOT NULL,
	FOREIGN KEY (`destination_id`) REFERENCES `destinations`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `spots` (
	`id` text PRIMARY KEY NOT NULL,
	`destination_id` text NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`description` text NOT NULL,
	`address` text,
	`price_range` text NOT NULL,
	`rating` real,
	`stay_duration_min` integer NOT NULL,
	`tags` text NOT NULL,
	`image_url` text,
	`latitude` real,
	`longitude` real,
	`opening_hours` text,
	`created_at` text DEFAULT '(datetime(''now''))' NOT NULL,
	FOREIGN KEY (`destination_id`) REFERENCES `destinations`(`id`) ON UPDATE no action ON DELETE no action
);
