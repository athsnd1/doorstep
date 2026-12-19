import type { Request, Response, NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  const [user] = await db.select().from(users).where(eq(users.clerkId, userId));
  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  res.locals.adminId = user.id;
  next();
}