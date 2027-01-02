CREATE TABLE `account` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`password` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `assets_3d` (
	`id` text PRIMARY KEY NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`blob_url` text NOT NULL,
	`overrides_json` text DEFAULT '{}' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`updated_by` text,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_id` text NOT NULL,
	`action` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text,
	`details_json` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `friendships` (
	`id` text PRIMARY KEY NOT NULL,
	`requester_id` text NOT NULL,
	`addressee_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`requester_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`addressee_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `game_invites` (
	`id` text PRIMARY KEY NOT NULL,
	`from_user_id` text NOT NULL,
	`to_user_id` text NOT NULL,
	`room_code` text NOT NULL,
	`map_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`from_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`to_user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `id_sequences` (
	`name` text PRIMARY KEY NOT NULL,
	`next_val` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `maps_catalog` (
	`id` text PRIMARY KEY NOT NULL,
	`name_ar` text NOT NULL,
	`name_en` text NOT NULL,
	`wilaya` text NOT NULL,
	`length_km` real NOT NULL,
	`thumb_url` text,
	`traffic_density` real DEFAULT 0.6 NOT NULL,
	`default_hour` real DEFAULT 8 NOT NULL,
	`visible` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `platform_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`category` text NOT NULL,
	`value_json` text NOT NULL,
	`default_json` text NOT NULL,
	`min_val` real,
	`max_val` real,
	`enabled` integer DEFAULT true NOT NULL,
	`description` text NOT NULL,
	`updated_by` text,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `player_inventory` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`item_id` text NOT NULL,
	`item_type` text NOT NULL,
	`equipped` integer DEFAULT false NOT NULL,
	`meta_json` text,
	`acquired_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_inv_user` ON `player_inventory` (`user_id`);--> statement-breakpoint
CREATE TABLE `player_profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`public_id` integer NOT NULL,
	`username` text NOT NULL,
	`display_name` text NOT NULL,
	`phone` text,
	`avatar_url` text,
	`role_slug` text DEFAULT 'player' NOT NULL,
	`is_guest` integer DEFAULT false NOT NULL,
	`is_hidden` integer DEFAULT false NOT NULL,
	`deleted_at` integer,
	`ban_until` integer,
	`ban_reason` text,
	`xp` integer DEFAULT 0 NOT NULL,
	`level` integer DEFAULT 1 NOT NULL,
	`total_km` real DEFAULT 0 NOT NULL,
	`best_score` integer DEFAULT 0 NOT NULL,
	`wilaya_code` text DEFAULT '16' NOT NULL,
	`privacy_friend_requests` text DEFAULT 'everyone' NOT NULL,
	`active_frame_id` text,
	`active_id_style` text,
	`last_seen_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `player_profiles_public_id_unique` ON `player_profiles` (`public_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `player_profiles_username_unique` ON `player_profiles` (`username`);--> statement-breakpoint
CREATE INDEX `idx_profiles_best_score` ON `player_profiles` (`best_score`);--> statement-breakpoint
CREATE INDEX `idx_profiles_xp` ON `player_profiles` (`xp`);--> statement-breakpoint
CREATE TABLE `player_vehicles` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`car_id` text NOT NULL,
	`paint_hex` text,
	`roof` text DEFAULT 'none' NOT NULL,
	`plate_wilaya` text DEFAULT '16' NOT NULL,
	`plate_year` text DEFAULT '18' NOT NULL,
	`plate_class` text DEFAULT '1' NOT NULL,
	`plate_serial` text DEFAULT '49238' NOT NULL,
	`sticker` text DEFAULT 'none' NOT NULL,
	`upgrades_json` text DEFAULT '{}' NOT NULL,
	`fuel` real DEFAULT 0.7 NOT NULL,
	`wear` real DEFAULT 0 NOT NULL,
	`unlocked_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_user_car` ON `player_vehicles` (`user_id`,`car_id`);--> statement-breakpoint
CREATE TABLE `roles` (
	`slug` text PRIMARY KEY NOT NULL,
	`name_ar` text NOT NULL,
	`name_en` text NOT NULL,
	`permissions_json` text NOT NULL,
	`is_system` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `runs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`map_id` text NOT NULL,
	`car_id` text NOT NULL,
	`distance_km` real NOT NULL,
	`duration_sec` real NOT NULL,
	`max_speed_kmh` real NOT NULL,
	`crashed` integer DEFAULT false NOT NULL,
	`coop` integer DEFAULT false NOT NULL,
	`score` integer DEFAULT 0 NOT NULL,
	`xp_earned` integer DEFAULT 0 NOT NULL,
	`coins_earned` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_runs_user_day` ON `runs` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `session` (
	`id` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL,
	`token` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`user_id` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);--> statement-breakpoint
CREATE TABLE `settings_history` (
	`id` text PRIMARY KEY NOT NULL,
	`setting_key` text NOT NULL,
	`old_value_json` text NOT NULL,
	`new_value_json` text NOT NULL,
	`changed_by` text NOT NULL,
	`note` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `shop_items` (
	`id` text PRIMARY KEY NOT NULL,
	`category` text NOT NULL,
	`name_ar` text NOT NULL,
	`name_en` text NOT NULL,
	`rarity` text DEFAULT 'common' NOT NULL,
	`pattern` text,
	`price` integer NOT NULL,
	`stock` integer,
	`sold_count` integer DEFAULT 0 NOT NULL,
	`is_animated` integer DEFAULT false NOT NULL,
	`preview_url` text,
	`meta_json` text DEFAULT '{}' NOT NULL,
	`expires_at` integer,
	`visible` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`plan` text DEFAULT 'free' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `translations` (
	`id` text PRIMARY KEY NOT NULL,
	`lang` text NOT NULL,
	`key` text NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_lang_key` ON `translations` (`lang`,`key`);--> statement-breakpoint
CREATE TABLE `user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`email_verified` integer DEFAULT false NOT NULL,
	`image` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
CREATE TABLE `vehicles_catalog` (
	`id` text PRIMARY KEY NOT NULL,
	`name_ar` text NOT NULL,
	`name_en` text NOT NULL,
	`glb_url` text NOT NULL,
	`price` integer DEFAULT 0 NOT NULL,
	`unlock_type` text DEFAULT 'free' NOT NULL,
	`unlock_level` integer DEFAULT 1 NOT NULL,
	`unlock_km` real DEFAULT 0 NOT NULL,
	`require_pay_after_unlock` integer DEFAULT false NOT NULL,
	`resell_pct` real DEFAULT 0.5 NOT NULL,
	`stats_json` text DEFAULT '{}' NOT NULL,
	`paints_json` text DEFAULT '[]' NOT NULL,
	`visible` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `wallet_transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`amount` integer NOT NULL,
	`balance_after` integer NOT NULL,
	`reason` text NOT NULL,
	`actor_id` text,
	`meta_json` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_wallet_tx_user` ON `wallet_transactions` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `wallets` (
	`user_id` text PRIMARY KEY NOT NULL,
	`balance` integer DEFAULT 5000 NOT NULL,
	`total_earned` integer DEFAULT 5000 NOT NULL,
	`total_spent` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
