ALTER TYPE "property_type" ADD VALUE 'hostel';--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "contact_phone" text NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "amenities" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "rejection_reason" text;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "reviewed_by" uuid;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "reviewed_at" timestamp;--> statement-breakpoint
ALTER TABLE "property_images" ADD COLUMN "storage_key" text NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ALTER COLUMN "latitude" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ALTER COLUMN "longitude" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_reviewed_by_users_id_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id");