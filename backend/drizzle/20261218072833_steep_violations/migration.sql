CREATE TYPE "applicant_type" AS ENUM('agent', 'landlord');--> statement-breakpoint
CREATE TYPE "application_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "verification_audit_action" AS ENUM('document_viewed', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "verification_document_type" AS ENUM('government_id', 'ownership_document', 'authorization_letter', 'business_document', 'other');--> statement-breakpoint
CREATE TABLE "verification_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"applicant_type" "applicant_type" NOT NULL,
	"status" "application_status" DEFAULT 'pending'::"application_status" NOT NULL,
	"agency_name" text,
	"agency_address" text,
	"agency_phone" text,
	"property_address" text,
	"authorization_details" text,
	"rejection_reason" text,
	"reviewed_by" uuid,
	"reviewed_at" timestamp,
	"submitted_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification_audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"application_id" uuid NOT NULL,
	"document_id" uuid,
	"admin_id" uuid NOT NULL,
	"action" "verification_audit_action" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"application_id" uuid NOT NULL,
	"document_type" "verification_document_type" NOT NULL,
	"file_name" text NOT NULL,
	"storage_key" text NOT NULL,
	"mime_type" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "verification_applications" ADD CONSTRAINT "verification_applications_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "verification_applications" ADD CONSTRAINT "verification_applications_reviewed_by_users_id_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "verification_audit_logs" ADD CONSTRAINT "verification_audit_logs_d1pK9UZIv9bY_fkey" FOREIGN KEY ("application_id") REFERENCES "verification_applications"("id");--> statement-breakpoint
ALTER TABLE "verification_audit_logs" ADD CONSTRAINT "verification_audit_logs_aKWzSaSya3EI_fkey" FOREIGN KEY ("document_id") REFERENCES "verification_documents"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "verification_audit_logs" ADD CONSTRAINT "verification_audit_logs_admin_id_users_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "verification_documents" ADD CONSTRAINT "verification_documents_hODJEy1cC6Dv_fkey" FOREIGN KEY ("application_id") REFERENCES "verification_applications"("id") ON DELETE CASCADE;