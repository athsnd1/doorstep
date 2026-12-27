import { and, eq, isNull, notInArray, or } from "drizzle-orm";
import { db } from "../db/index.js";
import { properties, users } from "../db/schema.js";

export const visibleToStudents = and(
  or(
    eq(properties.verificationStatus, "approved"),
    and(
      eq(properties.verificationStatus, "pending"),
      isNull(properties.rejectionReason)
    )
  ),
  notInArray(
    properties.ownerId,
    db.select({ id: users.id }).from(users).where(eq(users.isSuspended, true))
  )
)!;