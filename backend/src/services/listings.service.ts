import {
  and,
  arrayContains,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lte,
  or,
  sql, isNull
} from "drizzle-orm";
import { assertUuid } from "./admin-verification.service.js";
import { db } from "../db/index.js";
import {
  users,
  properties,
  propertyImages,
  propertyTypeEnum,
  savedProperties,
} from "../db/schema.js";
import { normalizeNigerianPhone } from "./users.service.js";
import { uploadListingImage, deleteListingImages } from "./storage.service.js";
import { getRatingSummaries } from "./reviews.service.js";
import { visibleToStudents } from "./listing-visibility.js";
import { AREA_NAMES, CAMPUS_AREAS, CITY } from "../config/areas.js";

type PropertyType = (typeof propertyTypeEnum.enumValues)[number];

export const AMENITIES = ["wifi", "ac", "water_supply", "power_backup"];

const MAX_PRICE = 1_000_000_000;
const MAX_IMAGES = 8;

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

const str = (value: unknown) =>
  typeof value === "string"
    ? value.trim()
    : typeof value === "number"
      ? String(value)
      : "";

function requiredText(value: unknown, label: string, max: number) {
  const text = str(value);
  if (!text) throw httpError(400, `${label} is required`);
  if (text.length > max) {
    throw httpError(400, `${label} must be ${max} characters or fewer`);
  }
  return text;
}

function optionalText(value: unknown, label: string, max: number) {
  const text = str(value);
  if (text.length > max) {
    throw httpError(400, `${label} must be ${max} characters or fewer`);
  }
  return text || null;
}

function optionalInt(value: unknown, label: string, max: number) {
  const text = str(value);
  if (!text) return null;
  const n = Number(text);
  if (!Number.isInteger(n) || n < 0 || n > max) {
    throw httpError(400, `${label} must be a whole number from 0 to ${max}`);
  }
  return n;
}

const parsers = {
  title: (v: unknown) => requiredText(v, "Title", 100),
  description: (v: unknown) => optionalText(v, "Description", 2000),
  type: (v: unknown) => {
    const type = str(v);
    if (!(propertyTypeEnum.enumValues as readonly string[]).includes(type)) {
      throw httpError(400, "Choose a valid property type");
    }
    return type as PropertyType;
  },
  price: (v: unknown) => {
    const price = Number(str(v));
    if (!Number.isFinite(price) || price <= 0 || price > MAX_PRICE) {
      throw httpError(400, "Enter a valid rent amount");
    }
    return price.toFixed(2);
  },
  bedrooms: (v: unknown) => optionalInt(v, "Bedrooms", 20),
  bathrooms: (v: unknown) => optionalInt(v, "Bathrooms", 20),
  address: (v: unknown) => requiredText(v, "Address", 200),
  neighbourhood: (v: unknown) => {
    const area = str(v);
    if (!AREA_NAMES.includes(area)) {
      throw httpError(400, "Choose an area from the list");
    }
    return area;
  },
  contactPhone: (v: unknown) => {
    const phone = normalizeNigerianPhone(str(v));
    if (!phone) {
      throw httpError(400, "Enter a valid Nigerian mobile number for contact");
    }
    return phone;
  },
  amenities: (v: unknown) => {
    const amenities = [
      ...new Set(([] as unknown[]).concat(v ?? []).map(str).filter(Boolean)),
    ];
    if (!amenities.every((a) => AMENITIES.includes(a))) {
      throw httpError(400, "Invalid amenity selected");
    }
    return amenities;
  },
};

type CreateListingInput = {
  clerkId: string;
  body: Record<string, any>;
  files: Express.Multer.File[];
};

export async function createListing({ clerkId, body, files }: CreateListingInput) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "User not found");
  if (user.role !== "agent" && user.role !== "landlord") {
    throw httpError(403, "Only agents and landlords can create listings");
  }
  if (user.verificationStatus !== "approved") {
    throw httpError(403, "Only verified agents and landlords can create listings");
  }

  // Validate every field before touching storage
  const title = parsers.title(body.title);
  const description = parsers.description(body.description);
  const type = parsers.type(body.type);
  const price = parsers.price(body.price);
  const bedrooms = parsers.bedrooms(body.bedrooms);
  const bathrooms = parsers.bathrooms(body.bathrooms);
  const address = parsers.address(body.address);
  const city = CITY;
  const neighbourhood = parsers.neighbourhood(body.neighbourhood);

  // Contact number: the one in the form, else the owner's saved phone
  const contactPhone = parsers.contactPhone(
    str(body.contactPhone) || user.phone || ""
  );
  const amenities = parsers.amenities(body.amenities);

  if (files.length === 0) throw httpError(400, "Add at least one photo");
  if (files.length > MAX_IMAGES) {
    throw httpError(400, `You can add up to ${MAX_IMAGES} photos`);
  }

  // Upload photos first and remember the keys, so a failure can clean up
  const uploaded: Awaited<ReturnType<typeof uploadListingImage>>[] = [];
  try {
    for (const file of files) {
      uploaded.push(await uploadListingImage(file, user.id));
    }

    return await db.transaction(async (tx) => {
      const [property] = await tx
        .insert(properties)
        .values({
          ownerId: user.id,
          title,
          description,
          type,
          price,
          bedrooms,
          bathrooms,
          address,
          city,
          neighbourhood,
          contactPhone,
          amenities,
        })
        .returning({
          id: properties.id,
          verificationStatus: properties.verificationStatus,
        });

      // The first photo is the cover photo
      await tx.insert(propertyImages).values(
        uploaded.map((img, i) => ({
          propertyId: property.id,
          imageUrl: img.imageUrl,
          storageKey: img.storageKey,
          isPrimary: i === 0,
          sortOrder: i,
        }))
      );

      return property;
    });
  } catch (err) {
    await deleteListingImages(uploaded.map((img) => img.storageKey));
    throw err;
  }
}

export async function listMyListings(clerkId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "User not found");
  if (user.role !== "agent" && user.role !== "landlord") {
    throw httpError(403, "Only agents and landlords have listings");
  }

  const listings = await db
    .select({
      id: properties.id,
      title: properties.title,
      type: properties.type,
      price: properties.price,
      neighbourhood: properties.neighbourhood,
      city: properties.city,
      verificationStatus: properties.verificationStatus,
      availability: properties.availability,
      rejectionReason: properties.rejectionReason,
      reviewedAt: properties.reviewedAt,
      createdAt: properties.createdAt,
    })
    .from(properties)
    .where(eq(properties.ownerId, user.id))
    .orderBy(desc(properties.createdAt));

  if (listings.length === 0) return [];

  const covers = await db
    .select({
      propertyId: propertyImages.propertyId,
      imageUrl: propertyImages.imageUrl,
    })
    .from(propertyImages)
    .where(
      and(
        inArray(
          propertyImages.propertyId,
          listings.map((l) => l.id)
        ),
        eq(propertyImages.isPrimary, true)
      )
    );

  const ratings = await getRatingSummaries(listings.map((l) => l.id));
  
  return listings.map((listing) => ({
    ...listing,
    coverImageUrl:
      covers.find((c) => c.propertyId === listing.id)?.imageUrl ?? null,
    averageRating: ratings.get(listing.id)?.average ?? null,
    reviewCount: ratings.get(listing.id)?.count ?? 0,
  }));
}

export async function getListing(clerkId: string, listingId: string) {
  assertUuid(listingId);

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));
  if (!user) throw httpError(404, "User not found");

  const [row] = await db
    .select({
      id: properties.id,
      ownerId: properties.ownerId,
      ownerSuspended: users.isSuspended,
      title: properties.title,
      description: properties.description,
      type: properties.type,
      purpose: properties.purpose,
      price: properties.price,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      address: properties.address,
      city: properties.city,
      neighbourhood: properties.neighbourhood,
      contactPhone: properties.contactPhone,
      amenities: properties.amenities,
      availability: properties.availability,
      verificationStatus: properties.verificationStatus,
      rejectionReason: properties.rejectionReason,
      createdAt: properties.createdAt,
      owner: {
        firstName: users.firstName,
        lastName: users.lastName,
        role: users.role,
      },
    })
    .from(properties)
    .innerJoin(users, eq(properties.ownerId, users.id))
    .where(eq(properties.id, listingId));

  const isOwner = row?.ownerId === user.id;

  // Rejected listings are only visible to their owner and to admins
  const hidden =
    row?.ownerSuspended ||
    row?.verificationStatus === "rejected" ||
    (row?.verificationStatus === "pending" && row.rejectionReason !== null);
  
  if (!row || (hidden && !isOwner && user.role !== "admin")) {
    throw httpError(404, "Listing not found");
  }

  const images = await db
    .select({
      id: propertyImages.id,
      imageUrl: propertyImages.imageUrl,
      isPrimary: propertyImages.isPrimary,
      sortOrder: propertyImages.sortOrder,
    })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, listingId))
    .orderBy(asc(propertyImages.sortOrder));

  const [savedRow] = await db
    .select({ id: savedProperties.id })
    .from(savedProperties)
    .where(
      and(
        eq(savedProperties.userId, user.id),
        eq(savedProperties.propertyId, listingId)
      )
  );

  const rating = (await getRatingSummaries([listingId])).get(listingId);

  const { ownerId: _ownerId, ownerSuspended: _suspended, rejectionReason, ...listing } = row;

  return {
    ...listing,
    // The rejection reason is only for the owner and admins
    rejectionReason: isOwner || user.role === "admin" ? rejectionReason : null,
    isOwner,
    isSaved: Boolean(savedRow),
    averageRating: rating?.average ?? null,
    reviewCount: rating?.count ?? 0,
    images,
  };
}

const EDITABLE_FIELDS = [
  "title",
  "description",
  "type",
  "price",
  "bedrooms",
  "bathrooms",
  "address",
  "neighbourhood",
  "contactPhone",
  "amenities",
] as const;

const AVAILABILITY_VALUES = ["available", "rented", "unavailable"];

export async function updateListing(
  clerkId: string,
  listingId: string,
  body: Record<string, any>
) {
  assertUuid(listingId);

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "User not found");
  if (user.role !== "agent" && user.role !== "landlord") {
    throw httpError(403, "Only agents and landlords can edit listings");
  }

  // Only the owner can edit. Anyone else gets a 404, same as a missing listing
  const [property] = await db
    .select()
    .from(properties)
    .where(and(eq(properties.id, listingId), eq(properties.ownerId, user.id)));

  if (!property) throw httpError(404, "Listing not found");

  const changes: Record<string, unknown> = {};
  let contentChanged = false;

  for (const key of EDITABLE_FIELDS) {
    if (!(key in body)) continue;
    const value = parsers[key](body[key]);
    if (JSON.stringify(value) !== JSON.stringify(property[key])) {
      changes[key] = value;
      contentChanged = true;
    }
  }

  if ("availability" in body) {
    const availability = str(body.availability);
    if (!AVAILABILITY_VALUES.includes(availability)) {
      throw httpError(400, "Choose a valid availability");
    }
    if (availability !== property.availability) {
      changes.availability = availability;
    }
  }

  // Nothing actually changed
  if (Object.keys(changes).length === 0) {
    return { id: property.id, verificationStatus: property.verificationStatus };
  }

  // Changing what the admin looked at sends the listing back for review
  if (contentChanged && property.verificationStatus !== "pending") {
    changes.verificationStatus = "pending";
    changes.reviewedBy = null;
    changes.reviewedAt = null;
  }

  const [updated] = await db
    .update(properties)
    .set(changes as Partial<typeof properties.$inferInsert>)
    .where(eq(properties.id, property.id))
    .returning({
      id: properties.id,
      verificationStatus: properties.verificationStatus,
    });

  return updated;
}

const SEND_BACK_FOR_REVIEW = {
  verificationStatus: "pending",
  reviewedBy: null,
  reviewedAt: null,
} as const;

// Shared check for owner-only actions. Anyone else gets a 404,
// the same as a listing that does not exist.
async function getOwnedListing(clerkId: string, listingId: string) {
  assertUuid(listingId);

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "User not found");
  if (user.role !== "agent" && user.role !== "landlord") {
    throw httpError(403, "Only agents and landlords can manage listings");
  }

  const [property] = await db
    .select()
    .from(properties)
    .where(and(eq(properties.id, listingId), eq(properties.ownerId, user.id)));

  if (!property) throw httpError(404, "Listing not found");

  return { user, property };
}

export async function deleteListing(clerkId: string, listingId: string) {
  const { property } = await getOwnedListing(clerkId, listingId);

  // Remember the files before their rows disappear
  const images = await db
    .select({ storageKey: propertyImages.storageKey })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, property.id));

  // Photos, reviews and saved entries are removed by the database (cascade)
  await db.delete(properties).where(eq(properties.id, property.id));

  // The listing is already gone, so a storage hiccup must not look like a failure
  try {
    await deleteListingImages(images.map((i) => i.storageKey));
  } catch (err) {
    console.error(`Photo cleanup failed for deleted listing ${property.id}`, err);
  }

  return { id: property.id };
}

export async function addListingImages(
  clerkId: string,
  listingId: string,
  files: Express.Multer.File[]
) {
  const { user, property } = await getOwnedListing(clerkId, listingId);

  if (files.length === 0) throw httpError(400, "Add at least one photo");

  const existing = await db
    .select({ sortOrder: propertyImages.sortOrder })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, property.id));

  if (existing.length + files.length > MAX_IMAGES) {
    throw httpError(400, `A listing can have up to ${MAX_IMAGES} photos`);
  }

  const nextOrder =
    existing.reduce((max, img) => Math.max(max, img.sortOrder), -1) + 1;

  const uploaded: Awaited<ReturnType<typeof uploadListingImage>>[] = [];
  try {
    for (const file of files) {
      uploaded.push(await uploadListingImage(file, user.id));
    }

    await db.transaction(async (tx) => {
      await tx.insert(propertyImages).values(
        uploaded.map((img, i) => ({
          propertyId: property.id,
          imageUrl: img.imageUrl,
          storageKey: img.storageKey,
          isPrimary: existing.length === 0 && i === 0,
          sortOrder: nextOrder + i,
        }))
      );

      // New photos have not been seen by an admin yet
      if (property.verificationStatus !== "pending") {
        await tx
          .update(properties)
          .set(SEND_BACK_FOR_REVIEW)
          .where(eq(properties.id, property.id));
      }
    });
  } catch (err) {
    await deleteListingImages(uploaded.map((img) => img.storageKey));
    throw err;
  }

  return { id: property.id, verificationStatus: "pending" as const };
}

export async function removeListingImage(
  clerkId: string,
  listingId: string,
  imageId: string
) {
  const { property } = await getOwnedListing(clerkId, listingId);
  assertUuid(imageId);

  const images = await db
    .select()
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, property.id))
    .orderBy(asc(propertyImages.sortOrder));

  const target = images.find((i) => i.id === imageId);
  if (!target) throw httpError(404, "Photo not found");
  if (images.length === 1) {
    throw httpError(400, "A listing needs at least one photo");
  }

  await db.transaction(async (tx) => {
    await tx.delete(propertyImages).where(eq(propertyImages.id, target.id));

    // If the cover was removed, the next photo becomes the cover
    if (target.isPrimary) {
      const next = images.find((i) => i.id !== target.id);
      if (next) {
        await tx
          .update(propertyImages)
          .set({ isPrimary: true })
          .where(eq(propertyImages.id, next.id));
      }
    }
  });

  try {
    await deleteListingImages([target.storageKey]);
  } catch (err) {
    console.error(`Photo cleanup failed for image ${target.id}`, err);
  }

  return { id: target.id };
}

export async function setCoverImage(
  clerkId: string,
  listingId: string,
  imageId: string
) {
  const { property } = await getOwnedListing(clerkId, listingId);
  assertUuid(imageId);

  const images = await db
    .select({ id: propertyImages.id })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, property.id))
    .orderBy(asc(propertyImages.sortOrder));

  const target = images.find((i) => i.id === imageId);
  if (!target) throw httpError(404, "Photo not found");

  // The cover moves to the front, the rest keep their order
  const ordered = [target, ...images.filter((i) => i.id !== imageId)];

  await db.transaction(async (tx) => {
    for (const [index, image] of ordered.entries()) {
      await tx
        .update(propertyImages)
        .set({ sortOrder: index, isPrimary: index === 0 })
        .where(eq(propertyImages.id, image.id));
    }
  });

  return { id: target.id };
}

const PAGE_SIZE_DEFAULT = 12;
const PAGE_SIZE_MAX = 24;

// Stops a search for "100%" from acting as a wildcard
const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

function priceFilter(value: unknown, label: string) {
  const text = str(value);
  if (!text) return null;
  const n = Number(text);
  if (!Number.isFinite(n) || n < 0 || n > MAX_PRICE) {
    throw httpError(400, `${label} is not a valid amount`);
  }
  return n.toFixed(2);
}

export async function browseListings(
  clerkId: string,
  query: Record<string, any>
) {
  const [viewer] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.clerkId, clerkId));
  if (!viewer) throw httpError(404, "User not found");
  
  const conditions = [
    // Rejected listings are never shown, and rented ones leave the feed
    visibleToStudents,
    eq(properties.availability, "available"),
  ];

  const q = str(query.q).slice(0, 100);
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    conditions.push(
      or(
        ilike(properties.title, pattern),
        ilike(properties.neighbourhood, pattern),
        ilike(properties.city, pattern),
        ilike(properties.address, pattern),
        ilike(properties.description, pattern)
      )!
    );
  }

  const type = str(query.type);
  if (type) {
    if (!(propertyTypeEnum.enumValues as readonly string[]).includes(type)) {
      throw httpError(400, "Invalid property type");
    }
    conditions.push(eq(properties.type, type as PropertyType));
  }

  const campus = str(query.campus);
  if (campus) {
    if (campus !== "town" && campus !== "permanent") {
      throw httpError(400, "Invalid campus");
    }
    conditions.push(inArray(properties.neighbourhood, CAMPUS_AREAS[campus]));
  }

  const minPrice = priceFilter(query.minPrice, "Minimum price");
  const maxPrice = priceFilter(query.maxPrice, "Maximum price");
  if (minPrice) conditions.push(gte(properties.price, minPrice));
  if (maxPrice) conditions.push(lte(properties.price, maxPrice));

  // Comma separated, and a listing must have all of them
  const amenities = str(query.amenities)
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);
  if (amenities.length > 0) {
    if (!amenities.every((a) => AMENITIES.includes(a))) {
      throw httpError(400, "Invalid amenity selected");
    }
    conditions.push(arrayContains(properties.amenities, amenities));
  }

  const pageSize = Math.min(
    Math.max(parseInt(str(query.pageSize), 10) || PAGE_SIZE_DEFAULT, 1),
    PAGE_SIZE_MAX
  );
  const page = Math.max(parseInt(str(query.page), 10) || 1, 1);

  const where = and(...conditions);

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(properties)
    .where(where);

  const rows = await db
    .select({
      id: properties.id,
      title: properties.title,
      type: properties.type,
      price: properties.price,
      neighbourhood: properties.neighbourhood,
      city: properties.city,
      verificationStatus: properties.verificationStatus,
      availability: properties.availability,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      createdAt: properties.createdAt,
    })
    .from(properties)
    .where(where)
    .orderBy(
      sql`CASE WHEN ${properties.verificationStatus} = 'approved' THEN 0 ELSE 1 END`,
      desc(properties.createdAt)
    )
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  if (rows.length === 0) return { items: [], total, page, pageSize };

  const covers = await db
    .select({
      propertyId: propertyImages.propertyId,
      imageUrl: propertyImages.imageUrl,
    })
    .from(propertyImages)
    .where(
      and(
        inArray(
          propertyImages.propertyId,
          rows.map((r) => r.id)
        ),
        eq(propertyImages.isPrimary, true)
      )
    );

  const saved = await db
    .select({ propertyId: savedProperties.propertyId })
    .from(savedProperties)
    .where(
      and(
        eq(savedProperties.userId, viewer.id),
        inArray(
          savedProperties.propertyId,
          rows.map((r) => r.id)
        )
      )
    );
  const savedIds = new Set(saved.map((s) => s.propertyId));
  const ratings = await getRatingSummaries(rows.map((r) => r.id));

  const items = rows.map((row) => ({
    ...row,
    coverImageUrl: covers.find((c) => c.propertyId === row.id)?.imageUrl ?? null,
    isSaved: savedIds.has(row.id),
    averageRating: ratings.get(row.id)?.average ?? null,
    reviewCount: ratings.get(row.id)?.count ?? 0,
  }));

  return { items, total, page, pageSize };
}

async function getStudent(clerkId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "User not found");
  if (user.role !== "student") {
    throw httpError(403, "Only students can save listings");
  }
  return user;
}

export async function saveListing(clerkId: string, listingId: string) {
  assertUuid(listingId);
  const user = await getStudent(clerkId);

  // Same visibility as browsing: hidden listings cannot be saved
  const [property] = await db
    .select({ id: properties.id })
    .from(properties)
    .where(
      and(
        eq(properties.id, listingId),
        visibleToStudents
      )
    );
  if (!property) throw httpError(404, "Listing not found");

  // Saving twice is harmless because of the unique index
  await db
    .insert(savedProperties)
    .values({ userId: user.id, propertyId: property.id })
    .onConflictDoNothing();

  return { id: property.id, saved: true };
}

export async function unsaveListing(clerkId: string, listingId: string) {
  assertUuid(listingId);
  const user = await getStudent(clerkId);

  await db
    .delete(savedProperties)
    .where(
      and(
        eq(savedProperties.userId, user.id),
        eq(savedProperties.propertyId, listingId)
      )
    );

  return { id: listingId, saved: false };
}

export async function listSavedListings(clerkId: string) {
  const user = await getStudent(clerkId);

  const rows = await db
    .select({
      id: properties.id,
      title: properties.title,
      type: properties.type,
      price: properties.price,
      neighbourhood: properties.neighbourhood,
      city: properties.city,
      verificationStatus: properties.verificationStatus,
      availability: properties.availability,
      bedrooms: properties.bedrooms,
      bathrooms: properties.bathrooms,
      createdAt: properties.createdAt,
    })
    .from(savedProperties)
    .innerJoin(properties, eq(savedProperties.propertyId, properties.id))
    .where(
      and(
        eq(savedProperties.userId, user.id),
        visibleToStudents
      )
    )
    .orderBy(desc(savedProperties.createdAt))
    .limit(100);

  if (rows.length === 0) return [];

  const covers = await db
    .select({
      propertyId: propertyImages.propertyId,
      imageUrl: propertyImages.imageUrl,
    })
    .from(propertyImages)
    .where(
      and(
        inArray(
          propertyImages.propertyId,
          rows.map((r) => r.id)
        ),
        eq(propertyImages.isPrimary, true)
      )
    );
  
  const ratings = await getRatingSummaries(rows.map((r) => r.id));

  return rows.map((row) => ({
    ...row,
    coverImageUrl: covers.find((c) => c.propertyId === row.id)?.imageUrl ?? null,
    isSaved: true,
    averageRating: ratings.get(row.id)?.average ?? null,
    reviewCount: ratings.get(row.id)?.count ?? 0,
  }));
}

export async function listAllListings() {
  const rows = await db
    .select({
      id: properties.id,
      title: properties.title,
      type: properties.type,
      price: properties.price,
      neighbourhood: properties.neighbourhood,
      city: properties.city,
      verificationStatus: properties.verificationStatus,
      availability: properties.availability,
      createdAt: properties.createdAt,
      ownerFirstName: users.firstName,
      ownerLastName: users.lastName,
      coverImageUrl: propertyImages.imageUrl,
    })
    .from(properties)
    .innerJoin(users, eq(properties.ownerId, users.id))
    .leftJoin(
      propertyImages,
      and(
        eq(propertyImages.propertyId, properties.id),
        eq(propertyImages.isPrimary, true)
      )
    )
    .orderBy(desc(properties.createdAt));

  return rows;
}

export async function adminDeleteListing(listingId: string) {
  assertUuid(listingId);

  const images = await db
    .select({ storageKey: propertyImages.storageKey })
    .from(propertyImages)
    .where(eq(propertyImages.propertyId, listingId));

  const [deleted] = await db
    .delete(properties)
    .where(eq(properties.id, listingId))
    .returning({ id: properties.id });

  if (!deleted) throw httpError(404, "Listing not found");

  try {
    await deleteListingImages(images.map((i) => i.storageKey));
  } catch (err) {
    console.error(`Photo cleanup failed for deleted listing ${listingId}`, err);
  }

  return deleted;
}