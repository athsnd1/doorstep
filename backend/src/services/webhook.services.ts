import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users, type NewUser } from '../db/schema.js';

export type UserSyncData = Pick<
  NewUser,
  'clerkId' | 'email' | 'firstName' | 'lastName' | 'imageUrl' | 'role'
  >;

  // For user.created: insert only. Never overwrites a row that's already there.
  export async function createUserIfMissing(data: UserSyncData) {
    await db.insert(users).values(data).onConflictDoNothing({ target: users.clerkId });
  }

// Insert the user, or update them if they already exist.
export async function upsertUser(data: UserSyncData) {
  await db
    .insert(users)
    .values(data)
    .onConflictDoUpdate({
      target: users.clerkId,
      set: {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        imageUrl: data.imageUrl,
        role: data.role,
      },
    });
}

export async function deleteUserByClerkId(clerkId: string) {
  await db.delete(users).where(eq(users.clerkId, clerkId));
}