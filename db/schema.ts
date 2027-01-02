import { sqliteTable, text, integer, real, uniqueIndex, index } from 'drizzle-orm/sqlite-core';

// ===== Better Auth Core Tables =====
export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export const session = sqliteTable('session', {
  id: text('id').primaryKey(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
});

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp_ms' }),
  refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp_ms' }),
  scope: text('scope'),
  password: text('password'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }),
});

// ===== Atomic Sequence Table (8-digit public IDs starting at 20270101) =====
export const idSequences = sqliteTable('id_sequences', {
  name: text('name').primaryKey(),
  nextVal: integer('next_val').notNull(),
});

// ===== Player Profiles (internal userId decoupled from visible publicId) =====
export const playerProfiles = sqliteTable('player_profiles', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  publicId: integer('public_id').notNull().unique(),
  username: text('username').notNull().unique(),
  displayName: text('display_name').notNull(),
  phone: text('phone'),
  avatarUrl: text('avatar_url'),
  roleSlug: text('role_slug').notNull().default('player'),
  isGuest: integer('is_guest', { mode: 'boolean' }).notNull().default(false),
  isHidden: integer('is_hidden', { mode: 'boolean' }).notNull().default(false),
  deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
  banUntil: integer('ban_until', { mode: 'timestamp_ms' }),
  banReason: text('ban_reason'),
  xp: integer('xp').notNull().default(0),
  level: integer('level').notNull().default(1),
  totalKm: real('total_km').notNull().default(0),
  bestScore: integer('best_score').notNull().default(0),
  wilayaCode: text('wilaya_code').notNull().default('16'),
  privacyFriendRequests: text('privacy_friend_requests').notNull().default('everyone'),
  activeFrameId: text('active_frame_id'),
  activeIdStyle: text('active_id_style'),
  lastSeenAt: integer('last_seen_at', { mode: 'timestamp_ms' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
}, (t) => [
  index('idx_profiles_best_score').on(t.bestScore),
  index('idx_profiles_xp').on(t.xp),
]);

// ===== Wallet & Immutable Ledger =====
export const wallets = sqliteTable('wallets', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  balance: integer('balance').notNull().default(5000),
  totalEarned: integer('total_earned').notNull().default(5000),
  totalSpent: integer('total_spent').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export const walletTransactions = sqliteTable('wallet_transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  balanceAfter: integer('balance_after').notNull(),
  reason: text('reason').notNull(),
  actorId: text('actor_id'),
  metaJson: text('meta_json'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
}, (t) => [
  index('idx_wallet_tx_user').on(t.userId, t.createdAt),
]);

// ===== Player Garage Vehicles & Inventory =====
export const playerVehicles = sqliteTable('player_vehicles', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  carId: text('car_id').notNull(),
  paintHex: text('paint_hex'),
  roof: text('roof').notNull().default('none'),
  plateWilaya: text('plate_wilaya').notNull().default('16'),
  plateYear: text('plate_year').notNull().default('18'),
  plateClass: text('plate_class').notNull().default('1'),
  plateSerial: text('plate_serial').notNull().default('49238'),
  sticker: text('sticker').notNull().default('none'),
  upgradesJson: text('upgrades_json').notNull().default('{}'),
  fuel: real('fuel').notNull().default(0.7),
  wear: real('wear').notNull().default(0),
  unlockedAt: integer('unlocked_at', { mode: 'timestamp_ms' }).notNull(),
}, (t) => [
  uniqueIndex('uq_user_car').on(t.userId, t.carId),
]);

export const playerInventory = sqliteTable('player_inventory', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  itemId: text('item_id').notNull(),
  itemType: text('item_type').notNull(),
  equipped: integer('equipped', { mode: 'boolean' }).notNull().default(false),
  metaJson: text('meta_json'),
  acquiredAt: integer('acquired_at', { mode: 'timestamp_ms' }).notNull(),
}, (t) => [
  index('idx_inv_user').on(t.userId),
]);

// ===== Runs & Anti-cheat History =====
export const runs = sqliteTable('runs', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  mapId: text('map_id').notNull(),
  carId: text('car_id').notNull(),
  distanceKm: real('distance_km').notNull(),
  durationSec: real('duration_sec').notNull(),
  maxSpeedKmh: real('max_speed_kmh').notNull(),
  crashed: integer('crashed', { mode: 'boolean' }).notNull().default(false),
  coop: integer('coop', { mode: 'boolean' }).notNull().default(false),
  score: integer('score').notNull().default(0),
  xpEarned: integer('xp_earned').notNull().default(0),
  coinsEarned: integer('coins_earned').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
}, (t) => [
  index('idx_runs_user_day').on(t.userId, t.createdAt),
]);

// ===== Dynamic Platform Control Settings + Version History =====
export const platformSettings = sqliteTable('platform_settings', {
  key: text('key').primaryKey(),
  category: text('category').notNull(),
  valueJson: text('value_json').notNull(),
  defaultJson: text('default_json').notNull(),
  minVal: real('min_val'),
  maxVal: real('max_val'),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
  description: text('description').notNull(),
  updatedBy: text('updated_by'),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export const settingsHistory = sqliteTable('settings_history', {
  id: text('id').primaryKey(),
  settingKey: text('setting_key').notNull(),
  oldValueJson: text('old_value_json').notNull(),
  newValueJson: text('new_value_json').notNull(),
  changedBy: text('changed_by').notNull(),
  note: text('note'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

// ===== RBAC Roles & Admin Audit Logs =====
export const roles = sqliteTable('roles', {
  slug: text('slug').primaryKey(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  permissionsJson: text('permissions_json').notNull(),
  isSystem: integer('is_system', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  actorId: text('actor_id').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id'),
  detailsJson: text('details_json'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

// ===== Catalogs (Vehicles, Maps, Shop, Special IDs, Subscriptions) =====
export const vehiclesCatalog = sqliteTable('vehicles_catalog', {
  id: text('id').primaryKey(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  glbUrl: text('glb_url').notNull(),
  price: integer('price').notNull().default(0),
  unlockType: text('unlock_type').notNull().default('free'), // free | buy | level | km | both
  unlockLevel: integer('unlock_level').notNull().default(1),
  unlockKm: real('unlock_km').notNull().default(0),
  requirePayAfterUnlock: integer('require_pay_after_unlock', { mode: 'boolean' }).notNull().default(false),
  resellPct: real('resell_pct').notNull().default(0.5),
  statsJson: text('stats_json').notNull().default('{}'),
  paintsJson: text('paints_json').notNull().default('[]'),
  visible: integer('visible', { mode: 'boolean' }).notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const mapsCatalog = sqliteTable('maps_catalog', {
  id: text('id').primaryKey(),
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  wilaya: text('wilaya').notNull(),
  lengthKm: real('length_km').notNull(),
  thumbUrl: text('thumb_url'),
  trafficDensity: real('traffic_density').notNull().default(0.6),
  defaultHour: real('default_hour').notNull().default(8),
  visible: integer('visible', { mode: 'boolean' }).notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const shopItems = sqliteTable('shop_items', {
  id: text('id').primaryKey(),
  category: text('category').notNull(), // special_id | frame | vehicle | accessory
  nameAr: text('name_ar').notNull(),
  nameEn: text('name_en').notNull(),
  rarity: text('rarity').notNull().default('common'), // suggested | best | epic | rare | common
  pattern: text('pattern'), // AAA | ABCD | AABB | null
  price: integer('price').notNull(),
  stock: integer('stock'), // null = unlimited, 1 = unique special ID
  soldCount: integer('sold_count').notNull().default(0),
  isAnimated: integer('is_animated', { mode: 'boolean' }).notNull().default(false),
  previewUrl: text('preview_url'),
  metaJson: text('meta_json').notNull().default('{}'),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }),
  visible: integer('visible', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

export const subscriptions = sqliteTable('subscriptions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  plan: text('plan').notNull().default('free'), // free | vip
  status: text('status').notNull().default('active'),
  startsAt: integer('starts_at', { mode: 'timestamp_ms' }).notNull(),
  endsAt: integer('ends_at', { mode: 'timestamp_ms' }),
});

// ===== Friends & 60s Game Invites =====
export const friendships = sqliteTable('friendships', {
  id: text('id').primaryKey(),
  requesterId: text('requester_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  addresseeId: text('addressee_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  status: text('status').notNull().default('pending'), // pending | accepted | blocked
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export const gameInvites = sqliteTable('game_invites', {
  id: text('id').primaryKey(),
  fromUserId: text('from_user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  toUserId: text('to_user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  roomCode: text('room_code').notNull(),
  mapId: text('map_id').notNull(),
  status: text('status').notNull().default('pending'), // pending | accepted | declined | expired
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
});

// ===== Translations & 3D Editor Scenes =====
export const translations = sqliteTable('translations', {
  id: text('id').primaryKey(),
  lang: text('lang').notNull(),
  key: text('key').notNull(),
  value: text('value').notNull(),
}, (t) => [
  uniqueIndex('uq_lang_key').on(t.lang, t.key),
]);

export const assets3d = sqliteTable('assets_3d', {
  id: text('id').primaryKey(),
  targetType: text('target_type').notNull(), // vehicle | map | character | prop
  targetId: text('target_id').notNull(),
  blobUrl: text('blob_url').notNull(),
  overridesJson: text('overrides_json').notNull().default('{}'),
  status: text('status').notNull().default('draft'), // draft | published
  version: integer('version').notNull().default(1),
  updatedBy: text('updated_by'),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});
