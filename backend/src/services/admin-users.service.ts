import { clerkClient } from "@clerk/express";
import { count, desc, eq, getTableColumns } from "drizzle-orm";
import { db } from "../db/index.js";
import { properties, users } from "../db/schema.js";
import { assertUuid } from "./admin-verification.service.js";

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

export async function listUsers() {
  const { clerkId: _clerkId, ...columns } = getTableColumns(users);

  return db
    .select({ ...columns, listingCount: count(properties.id) })
    .from(users)
    .leftJoin(properties, eq(properties.ownerId, users.id))
    .groupBy(users.id)
    .orderBy(desc(users.createdAt));
}

async function findUser(userId: string) {
  assertUuid(userId);
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) throw httpError(404, "User not found");
  return user;
}

export async function setSuspended(
  userId: string,
  adminId: string,
  suspended: unknown
) {
  if (typeof suspended !== "boolean") {
    throw httpError(400, "suspended must be true or false");
  }
  if (userId === adminId) {
    throw httpError(400, "You cannot suspend yourself");
  }

  const user = await findUser(userId);

  if (suspended) await clerkClient.users.banUser(user.clerkId);
  else await clerkClient.users.unbanUser(user.clerkId);

  await db
    .update(users)
    .set({ isSuspended: suspended })
    .where(eq(users.id, user.id));

  return { id: user.id, isSuspended: suspended };
}

export async function makeAdmin(userId: string) {
  const user = await findUser(userId);

  await clerkClient.users.updateUserMetadata(user.clerkId, {
    publicMetadata: { role: "admin" },
  });
  await db.update(users).set({ role: "admin" }).where(eq(users.id, user.id));

  return { id: user.id, role: "admin" as const };
}