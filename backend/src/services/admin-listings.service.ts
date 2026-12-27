import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "../db/index.js";
import { properties, propertyImages, users } from "../db/schema.js";
import { assertUuid } from "./admin-verification.service.js";

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

export async function listPendingListings() {
  const listings = await db
    .select({
      id: properties.id,
      title: properties.title,
      description: properties.description,
      type: properties.type,
      price: properties.price,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      address: properties.address,
      city: properties.city,
      neighbourhood: properties.neighbourhood,
      contactPhone: properties.contactPhone,
      amenities: properties.amenities,
      createdAt: properties.createdAt,
      owner: {
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        phone: users.phone,
        role: users.role,
      },
    })
    .from(properties)
    .innerJoin(users, eq(properties.ownerId, users.id))
    .where(eq(properties.verificationStatus, "pending"))
    .orderBy(asc(properties.createdAt));

  if (listings.length === 0) return [];

  // storageKey is not selected, it never needs to leave the server
  const images = await db
    .select({
      id: propertyImages.id,
      propertyId: propertyImages.propertyId,
      imageUrl: propertyImages.imageUrl,
      isPrimary: propertyImages.isPrimary,
      sortOrder: propertyImages.sortOrder,
    })
    .from(propertyImages)
    .where(
      inArray(
        propertyImages.propertyId,
        listings.map((l) => l.id)
      )
    )
    .orderBy(asc(propertyImages.sortOrder));

  return listings.map((listing) => ({
    ...listing,
    images: images.filter((img) => img.propertyId === listing.id),
  }));
}

export async function reviewListing(
  listingId: string,
  adminId: string,
  decision: unknown,
  rejectionReason?: unknown
) {
  assertUuid(listingId);

  const verdict =
    decision === "approved" || decision === "rejected" ? decision : null;
  if (!verdict) throw httpError(400, "Decision must be approved or rejected");

  const reason =
    typeof rejectionReason === "string" ? rejectionReason.trim() : "";
  if (verdict === "rejected" && !reason) {
    throw httpError(400, "A rejection reason is required");
  }
  if (reason.length > 500) {
    throw httpError(400, "Rejection reason must be 500 characters or fewer");
  }

  // The pending check is part of the update itself, so two quick clicks
  // can never review the same listing twice
  const [updated] = await db
    .update(properties)
    .set({
      verificationStatus: verdict,
      rejectionReason: verdict === "rejected" ? reason : null,
      reviewedBy: adminId,
      reviewedAt: new Date(),
    })
    .where(
      and(
        eq(properties.id, listingId),
        eq(properties.verificationStatus, "pending")
      )
    )
    .returning({
      id: properties.id,
      verificationStatus: properties.verificationStatus,
    });

  if (!updated) {
    const [existing] = await db
      .select({ id: properties.id })
      .from(properties)
      .where(eq(properties.id, listingId));

    throw existing
      ? httpError(409, "This listing has already been reviewed")
      : httpError(404, "Listing not found");
  }

  return updated;
}

export async function changeListingStatus(
  listingId: string,
  adminId: string,
  decision: unknown,
  rejectionReason?: unknown
) {
  assertUuid(listingId);

  if (decision !== "approved" && decision !== "rejected") {
    throw httpError(400, "Decision must be approved or rejected");
  }

  const reason =
    typeof rejectionReason === "string" ? rejectionReason.trim() : "";
  if (decision === "rejected" && (!reason || reason.length > 500)) {
    throw httpError(400, "Give a reason of 500 characters or fewer");
  }

  // Revoke works on approved listings, restore works on rejected ones
  const from = decision === "rejected" ? "approved" : "rejected";

  const [updated] = await db
    .update(properties)
    .set({
      verificationStatus: decision,
      rejectionReason: decision === "rejected" ? reason : null,
      reviewedBy: adminId,
      reviewedAt: new Date(),
    })
    .where(
      and(eq(properties.id, listingId), eq(properties.verificationStatus, from))
    )
    .returning({
      id: properties.id,
      verificationStatus: properties.verificationStatus,
    });

  if (!updated) {
    throw httpError(409, "Listing status has changed. Refresh and try again");
  }

  return updated;
}