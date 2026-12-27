
import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  numeric,
  integer,
  boolean,
  doublePrecision,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";

// --------------------
// ENUMS
// --------------------

export const roleEnum = pgEnum("role", [
  "student",
  "agent",
  "landlord",
  "admin",
]);

export const verificationStatusEnum = pgEnum(
  "verification_status",
  ["not_required", "pending", "approved", "rejected"]
);

export const propertyTypeEnum = pgEnum("property_type", [
  "self_contain",
  "one_bedroom",
  "two_bedroom",
  "three_bedroom",
  "shared_room",
  "hostel",
]);

export const listingPurposeEnum = pgEnum("listing_purpose", [
  "rent",
  "sale",
]);

export const propertyAvailabilityEnum = pgEnum(
  "property_availability",
  ["available", "rented", "sold", "unavailable"]
);

// --------------------
// USERS
// --------------------

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  clerkId: text("clerk_id").notNull().unique(),

  email: text("email"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  phone: text("phone"),
  imageUrl: text("image_url"),

  role: roleEnum("role"),

  // Optional saved/preferred location
  address: text("address"),
  city: text("city"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),

  verificationStatus: verificationStatusEnum("verification_status")
    .notNull()
    .default("not_required"),

  isSuspended: boolean("is_suspended").notNull().default(false),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});


export const applicantTypeEnum = pgEnum("applicant_type", [
  "agent",
  "landlord",
]);

export const applicationStatusEnum = pgEnum("application_status", [
  "pending",
  "approved",
  "rejected",
]);

export const verificationApplications = pgTable(
  "verification_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),

    applicantType: applicantTypeEnum("applicant_type").notNull(),

    status: applicationStatusEnum("status")
      .notNull()
      .default("pending"),

    // Agent information
    agencyName: text("agency_name"),
    agencyAddress: text("agency_address"),
    agencyPhone: text("agency_phone"),

    // Landlord/ownership information
    propertyAddress: text("property_address"),

    // Additional explanation or evidence
    authorizationDetails: text("authorization_details"),

    rejectionReason: text("rejection_reason"),

    reviewedBy: uuid("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),

    submittedAt: timestamp("submitted_at")
      .defaultNow()
      .notNull(),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  }
);

export const verificationAuditActionEnum = pgEnum(
  "verification_audit_action",
  ["document_viewed", "approved", "rejected"]
);

export const verificationAuditLogs = pgTable("verification_audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),

  applicationId: uuid("application_id")
    .notNull()
    .references(() => verificationApplications.id),

  documentId: uuid("document_id").references(
    () => verificationDocuments.id,
    { onDelete: "set null" }
  ),

  adminId: uuid("admin_id")
    .notNull()
    .references(() => users.id),

  action: verificationAuditActionEnum("action").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});


export const verificationDocumentTypeEnum = pgEnum(
  "verification_document_type",
  [
    "government_id",
    "ownership_document",
    "authorization_letter",
    "business_document",
    "other",
  ]
);

export const verificationDocuments = pgTable(
  "verification_documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    applicationId: uuid("application_id")
      .notNull()
      .references(() => verificationApplications.id, {
        onDelete: "cascade",
      }),

    documentType: verificationDocumentTypeEnum("document_type")
      .notNull(),

    fileName: text("file_name").notNull(),
    storageKey: text("storage_key").notNull(),
    mimeType: text("mime_type").notNull(),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  }
);


// --------------------
// PROPERTIES / LISTINGS
// --------------------

export const properties = pgTable("properties", {
  id: uuid("id").defaultRandom().primaryKey(),

  // Agent or landlord who submitted the listing
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id),

  title: text("title").notNull(),
  description: text("description"),

  type: propertyTypeEnum("type").notNull(),
  purpose: listingPurposeEnum("purpose")
    .notNull()
    .default("rent"),

  price: numeric("price", {
    precision: 12,
    scale: 2,
  }).notNull(),

  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),

  address: text("address").notNull(),
  city: text("city").notNull(),
  neighbourhood: text("neighbourhood"),

  // Optional for now: a map pin will be added later
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),

  // The number students call. Prefilled from the owner's phone in the form.
  contactPhone: text("contact_phone").notNull(),

  // wifi, ac, water_supply, power_backup
  amenities: text("amenities")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),

  availability: propertyAvailabilityEnum("availability")
    .notNull()
    .default("available"),

  verificationStatus: verificationStatusEnum("verification_status")
    .notNull()
    .default("pending"),

  rejectionReason: text("rejection_reason"),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

// --------------------
// PROPERTY IMAGES
// --------------------

export const propertyImages = pgTable("property_images", {
  id: uuid("id").defaultRandom().primaryKey(),

  propertyId: uuid("property_id")
    .notNull()
    .references(() => properties.id, { onDelete: "cascade" }),

  imageUrl: text("image_url").notNull(),

  storageKey: text("storage_key").notNull(),

  isPrimary: boolean("is_primary")
    .notNull()
    .default(false),

  sortOrder: integer("sort_order")
    .notNull()
    .default(0),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
});


export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),

    rating: integer("rating").notNull(),

    comment: text("comment"),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("reviews_user_property_idx")
      .on(table.userId, table.propertyId),

    check(
      "reviews_rating_check",
      sql`${table.rating} BETWEEN 1 AND 5`
    ),
  ]
);

export const savedProperties = pgTable(
  "saved_properties",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    propertyId: uuid("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),

    createdAt: timestamp("created_at")
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("saved_properties_user_property_idx")
      .on(table.userId, table.propertyId),
  ]
);

// --------------------
// SUPPORT TICKETS
// --------------------

export const supportTicketStatusEnum = pgEnum("support_ticket_status", [
  "open",
  "in_progress",
  "resolved",
]);

export const supportTickets = pgTable("support_tickets", {
  id: uuid("id").defaultRandom().primaryKey(),

  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),

  title: text("title").notNull(),
  description: text("description").notNull(),

  status: supportTicketStatusEnum("status")
    .notNull()
    .default("open"),

  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

// --------------------
// TYPES
// --------------------

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;

export type PropertyImage = typeof propertyImages.$inferSelect;
export type NewPropertyImage = typeof propertyImages.$inferInsert;

export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;

export type SavedProperty = typeof savedProperties.$inferSelect;
export type NewSavedProperty = typeof savedProperties.$inferInsert;

export type VerificationApplication = typeof verificationApplications.$inferSelect;
export type NewVerificationApplication = typeof verificationApplications.$inferInsert;

export type VerificationDocument = typeof verificationDocuments.$inferSelect;
export type NewVerificationDocument = typeof verificationDocuments.$inferInsert;

export type VerificationAuditLog = typeof verificationAuditLogs.$inferSelect;
export type NewVerificationAuditLog = typeof verificationAuditLogs.$inferInsert;

export type SupportTicket = typeof supportTickets.$inferSelect;
export type NewSupportTicket = typeof supportTickets.$inferInsert;