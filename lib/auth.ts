import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { eq, sql } from 'drizzle-orm';
import {
  getDb,
  user,
  session,
  account,
  verification,
  idSequences,
  playerProfiles,
  wallets,
  walletTransactions,
  playerVehicles,
} from '../db/index.js';
import { getSettingNumber } from './settings.js';

function createAuth() {
  const db = getDb();

  const socialProviders: Record<string, { clientId: string; clientSecret: string }> = {};
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }
  if (process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET) {
    socialProviders.facebook = {
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    };
  }

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: { user, session, account, verification },
    }),
    secret: process.env.BETTER_AUTH_SECRET || 'blf-dev-secret-change-in-vercel-env-20270101',
    basePath: '/api/auth',
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      async sendResetPassword({ user: u, url }) {
        console.log('[BlaFranat Password Reset]', u.email, url);
      },
    },
    emailVerification: {
      async sendVerificationEmail({ user: u, url }) {
        console.log('[BlaFranat Verify Email]', u.email, url);
      },
    },
    socialProviders,
    databaseHooks: {
      user: {
        create: {
          after: async (newUser) => {
            const isGuest = String(newUser.email || '').endsWith('@guest.blafaranat.local');
            await ensurePlayerProvisioned(newUser.id, newUser.name, newUser.image, isGuest);
          },
        },
      },
    },
  });
}

let _auth: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  if (!_auth) _auth = createAuth();
  return _auth;
}

export async function allocatePublicId(): Promise<number> {
  const db = getDb();
  await db
    .insert(idSequences)
    .values({ name: 'player_public_id', nextVal: 20270101 })
    .onConflictDoNothing();

  const updated = await db
    .update(idSequences)
    .set({ nextVal: sql`${idSequences.nextVal} + 1` })
    .where(eq(idSequences.name, 'player_public_id'))
    .returning({ val: idSequences.nextVal });

  if (!updated.length) throw new Error('Failed to allocate public ID');
  return updated[0].val - 1;
}

export async function ensurePlayerProvisioned(
  userId: string,
  name: string,
  image?: string | null,
  isGuest = false
) {
  const db = getDb();
  const existing = await db
    .select()
    .from(playerProfiles)
    .where(eq(playerProfiles.userId, userId))
    .limit(1);

  if (existing.length) return existing[0];

  const publicId = await allocatePublicId();
  const now = new Date();
  const cleanBase = (name || 'driver')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 12) || 'driver';
  const username = `${cleanBase}_${String(publicId).slice(-4)}`;
  const startBalance = await getSettingNumber('wallet.startingBalance', 5000);

  await db.insert(playerProfiles).values({
    userId,
    publicId,
    username,
    displayName: name || `سائق ${publicId}`,
    avatarUrl: image || null,
    roleSlug: isGuest ? 'guest' : 'player',
    isGuest,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(wallets).values({
    userId,
    balance: startBalance,
    totalEarned: startBalance,
    totalSpent: 0,
    updatedAt: now,
  }).onConflictDoNothing();

  await db.insert(walletTransactions).values({
    id: crypto.randomUUID(),
    userId,
    amount: startBalance,
    balanceAfter: startBalance,
    reason: 'رصيد ترحيبي عند إنشاء الحساب',
    actorId: 'system',
    createdAt: now,
  });

  // Unlock default starter vehicle
  await db.insert(playerVehicles).values({
    id: crypto.randomUUID(),
    userId,
    carId: 'golf75r',
    unlockedAt: now,
  }).onConflictDoNothing();

  const created = await db
    .select()
    .from(playerProfiles)
    .where(eq(playerProfiles.userId, userId))
    .limit(1);
  return created[0];
}

// createAuth/getAuth defined above
