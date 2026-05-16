CREATE TABLE `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`scrape_job_id` text,
	`place_id` text NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`lat` real,
	`lng` real,
	`phone` text,
	`website` text,
	`email` text,
	`instagram` text,
	`facebook` text,
	`owner_name` text,
	`rating` real,
	`rating_count` integer,
	`categories` text,
	`primary_category` text,
	`has_website` integer DEFAULT false NOT NULL,
	`website_audit_score` integer,
	`website_audit_reason` text,
	`website_screenshot_key` text,
	`audited_at` integer,
	`enriched_at` integer,
	`status` text DEFAULT 'new' NOT NULL,
	`pinned` integer DEFAULT false NOT NULL,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`scrape_job_id`) REFERENCES `scrape_jobs`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_leads_place` ON `leads` (`place_id`);--> statement-breakpoint
CREATE INDEX `idx_leads_status` ON `leads` (`status`);--> statement-breakpoint
CREATE INDEX `idx_leads_job` ON `leads` (`scrape_job_id`);--> statement-breakpoint
CREATE TABLE `outreach` (
	`id` text PRIMARY KEY NOT NULL,
	`lead_id` text NOT NULL,
	`channel` text NOT NULL,
	`message` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`sent_at` integer,
	`response_notes` text,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_outreach_lead` ON `outreach` (`lead_id`);--> statement-breakpoint
CREATE TABLE `photos` (
	`id` text PRIMARY KEY NOT NULL,
	`lead_id` text NOT NULL,
	`source` text NOT NULL,
	`r2_key` text NOT NULL,
	`width` integer,
	`height` integer,
	`hash` text,
	`attribution` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_photos_lead` ON `photos` (`lead_id`);--> statement-breakpoint
CREATE TABLE `scrape_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`query` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`total_results` integer DEFAULT 0 NOT NULL,
	`serper_calls` integer DEFAULT 0 NOT NULL,
	`cost_usd` real DEFAULT 0 NOT NULL,
	`error_message` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`finished_at` integer
);
--> statement-breakpoint
CREATE TABLE `sites` (
	`id` text PRIMARY KEY NOT NULL,
	`lead_id` text NOT NULL,
	`template_id` text NOT NULL,
	`slug` text NOT NULL,
	`data_json` text NOT NULL,
	`r2_prefix` text NOT NULL,
	`public_url` text NOT NULL,
	`screenshot_key` text,
	`status` text DEFAULT 'building' NOT NULL,
	`build_log` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`last_build_at` integer,
	FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`template_id`) REFERENCES `templates`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sites_slug_unique` ON `sites` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_sites_lead` ON `sites` (`lead_id`);--> statement-breakpoint
CREATE INDEX `idx_sites_status` ON `sites` (`status`);--> statement-breakpoint
CREATE TABLE `templates` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`industries` text NOT NULL,
	`style` text NOT NULL,
	`thumbnail_key` text,
	`slots_schema` text,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
