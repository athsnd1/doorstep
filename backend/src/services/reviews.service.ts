import { and, count, desc, eq, inArray, sql, isNull, or } from "drizzle-orm";
import { db } from "../db/index.js";
import { properties, reviews, users } from "../db/schema.js";
import { assertUuid } from "./admin-verification.service.js";

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

const MAX_COMMENT = 1000;
const MAX_REVIEWS = 50;

type RatingSummary = { average: number; count: number };

// Average and number of reviews for several listings at once
export async function getRatingSummaries(ids: string[]) {
  const summaries = new Map<string, RatingSummary>();
  if (ids.length === 0) return summaries;

  const rows = await db
    .select({
      propertyId: reviews.propertyId,
      average: sql<string>`avg(${reviews.rating})`,
      total: count(),
    })
    .from(reviews)
    .where(inArray(reviews.propertyId, ids))
    .groupBy(reviews.propertyId);

  for (const row of rows) {
    summaries.set(row.propertyId, {
      average: Math.round(Number(row.average) * 10) / 10,
      count: row.total,
    });
  }
  return summaries;
}

function reviewerName(first: string | null, last: string | null) {
  const name = [first, last ? `${last[0]}.` : null].filter(Boolean).join(" ");
  return name || "Student";
}

async function getViewer(clerkId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));
  if (!user) throw httpError(404, "User not found");
  return user;
}

async function getStudent(clerkId: string) {
  const user = await getViewer(clerkId);
  if (user.role !== "student") {
    throw httpError(403, "Only students can review listings");
  }
  return user;
}

// Reviewable means visible to students
async function assertReviewable(listingId: string) {
  const [property] = await db
    .select({ id: properties.id })
    .from(properties)
    .where(
      and(
        eq(properties.id, listingId),
        or(
          eq(properties.verificationStatus, "approved"),
          and(
            eq(properties.verificationStatus, "pending"),
            isNull(properties.rejectionReason)
          )
        )
      )
    );
  if (!property) throw httpError(404, "Listing not found");
}

export async function listReviews(clerkId: string, listingId: string) {
  assertUuid(listingId);
  const viewer = await getViewer(clerkId);

  const [property] = await db
    .select({
      ownerId: properties.ownerId,
      verificationStatus: properties.verificationStatus,
      rejectionReason: properties.rejectionReason,
    })
    .from(properties)
    .where(eq(properties.id, listingId));

  // Same rule as the listing itself: rejected ones are for the owner and admins
  const hidden =
    property?.verificationStatus === "rejected" ||
    (property?.verificationStatus === "pending" &&
      property.rejectionReason !== null);
  
  const canSee =
    property &&
    (!hidden || property.ownerId === viewer.id || viewer.role === "admin");
  if (!canSee) throw httpError(404, "Listing not found");

  const rows = await db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      updatedAt: reviews.updatedAt,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.propertyId, listingId))
    .orderBy(desc(reviews.createdAt))
    .limit(MAX_REVIEWS);

  const summary = (await getRatingSummaries([listingId])).get(listingId) ?? {
    average: 0,
    count: 0,
  };

  return {
    summary,
    reviews: rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      reviewer: reviewerName(row.firstName, row.lastName),
      isMine: row.userId === viewer.id,
    })),
  };
}

export async function saveReview(
  clerkId: string,
  listingId: string,
  body: Record<string, any>
) {
  assertUuid(listingId);
  const student = await getStudent(clerkId);

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw httpError(400, "Choose a rating from 1 to 5");
  }

  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  if (comment.length > MAX_COMMENT) {
    throw httpError(400, `Comment must be ${MAX_COMMENT} characters or fewer`);
  }

  await assertReviewable(listingId);

  // One review per student per listing: a second save updates the first
  await db
    .insert(reviews)
    .values({
      userId: student.id,
      propertyId: listingId,
      rating,
      comment: comment || null,
    })
    .onConflictDoUpdate({
      target: [reviews.userId, reviews.propertyId],
      set: { rating, comment: comment || null, updatedAt: new Date() },
    });

  return (await getRatingSummaries([listingId])).get(listingId) ?? {
    average: 0,
    count: 0,
  };
}

export async function deleteReview(clerkId: string, listingId: string) {
  assertUuid(listingId);
  const student = await getStudent(clerkId);

  await db
    .delete(reviews)
    .where(
      and(eq(reviews.userId, student.id), eq(reviews.propertyId, listingId))
    );

  return { id: listingId, deleted: true };
}

export async function listAllReviews(clerkId: string) {
  const [user] = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.clerkId, clerkId))
    .limit(1);

  if (!user) {
    throw Object.assign(new Error("User not found"), { status: 404 });
  }

  if (user.role !== "student" && user.role !== "agent" && user.role !== "landlord") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }

  // Students see what they wrote; owners see what their listings received
  const filter =
    user.role === "student"
      ? eq(reviews.userId, user.id)
      : eq(properties.ownerId, user.id);

  return db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      updatedAt: reviews.updatedAt,
      listingId: properties.id,
      listingTitle: properties.title,
      reviewerFirstName: users.firstName,
      reviewerLastName: users.lastName,
      reviewerImageUrl: users.imageUrl,
    })
    .from(reviews)
    .innerJoin(properties, eq(reviews.propertyId, properties.id))
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(filter)
    .orderBy(desc(reviews.createdAt));
}