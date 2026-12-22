import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  users,
  properties,
  propertyImages,
  propertyTypeEnum,
} from "../db/schema.js";
import { normalizeNigerianPhone } from "./users.service.js";
import { uploadListingImage, deleteListingImages } from "./storage.service.js";

type PropertyType = (typeof propertyTypeEnum.enumValues)[number];

export const AMENITIES = ["wifi", "ac", "water_supply", "power_backup"];

const MAX_PRICE = 1_000_000_000;
const MAX_IMAGES = 8;

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

const str = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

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
  const title = requiredText(body.title, "Title", 100);
  const description = optionalText(body.description, "Description", 2000);

  const type = str(body.type);
  if (!(propertyTypeEnum.enumValues as readonly string[]).includes(type)) {
    throw httpError(400, "Choose a valid property type");
  }

  const price = Number(str(body.price));
  if (!Number.isFinite(price) || price <= 0 || price > MAX_PRICE) {
    throw httpError(400, "Enter a valid rent amount");
  }

  const bedrooms = optionalInt(body.bedrooms, "Bedrooms", 20);
  const bathrooms = optionalInt(body.bathrooms, "Bathrooms", 20);

  const address = requiredText(body.address, "Address", 200);
  const city = requiredText(body.city, "City", 80);
  const neighbourhood = requiredText(body.neighbourhood, "Area", 80);

  // Contact number: the one in the form, else the owner's saved phone
  const contactPhone = normalizeNigerianPhone(
    str(body.contactPhone) || user.phone || ""
  );
  if (!contactPhone) {
    throw httpError(400, "Enter a valid Nigerian mobile number for contact");
  }

  const amenities = [
    ...new Set(
      ([] as unknown[])
        .concat(body.amenities ?? [])
        .map(str)
        .filter(Boolean)
    ),
  ];
  if (!amenities.every((a) => AMENITIES.includes(a))) {
    throw httpError(400, "Invalid amenity selected");
  }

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
          type: type as PropertyType,
          price: price.toFixed(2),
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

  return listings.map((listing) => ({
    ...listing,
    coverImageUrl:
      covers.find((c) => c.propertyId === listing.id)?.imageUrl ?? null,
  }));
}