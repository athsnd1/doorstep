import { desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users, verificationApplications } from "../db/schema.js";

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

// Accepts 0803..., +234803..., 234803... and spaces or dashes.
// Always saves as +234XXXXXXXXXX.
export function normalizeNigerianPhone(input: string) {
  const cleaned = input.replace(/[\s\-()]/g, "");
  const match = cleaned.match(/^(?:\+?234|0)([789][01]\d{8})$/);
  return match ? `+234${match[1]}` : null;
}

export async function getMyProfile(clerkId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "Profile not found");

  // Only agents and landlords have a verification status to show
  let verification: "not_submitted" | "pending" | "approved" | "rejected" | null =
    null;

  if (user.role === "agent" || user.role === "landlord") {
    const [latest] = await db
      .select({ status: verificationApplications.status })
      .from(verificationApplications)
      .where(eq(verificationApplications.userId, user.id))
      .orderBy(desc(verificationApplications.submittedAt))
      .limit(1);

    verification = latest?.status ?? "not_submitted";
  }

  return {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    verification,
  };
}

export async function updateMyPhone(clerkId: string, phone: unknown) {
  if (typeof phone !== "string") throw httpError(400, "Phone number is required");

  const normalized = normalizeNigerianPhone(phone);
  if (!normalized) {
    throw httpError(400, "Enter a valid Nigerian mobile number, e.g. 0803 123 4567");
  }

  const [updated] = await db
    .update(users)
    .set({ phone: normalized })
    .where(eq(users.clerkId, clerkId))
    .returning({ phone: users.phone });

  if (!updated) throw httpError(404, "Profile not found");

  return { phone: updated.phone };
}