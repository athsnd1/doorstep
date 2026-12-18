import { eq, inArray } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  users,
  verificationApplications,
  verificationDocuments,
  verificationAuditLogs,
} from "../db/schema.js";
import { supabase, VERIFICATION_BUCKET } from "../lib/supabase.js";
import { deleteVerificationDocuments } from "./storage.service.js";

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function assertUuid(value: string) {
  if (!UUID_RE.test(value)) throw httpError(400, "Invalid id");
}

export async function listPendingApplications() {
  const applications = await db
    .select({
      id: verificationApplications.id,
      applicantType: verificationApplications.applicantType,
      agencyName: verificationApplications.agencyName,
      agencyAddress: verificationApplications.agencyAddress,
      agencyPhone: verificationApplications.agencyPhone,
      propertyAddress: verificationApplications.propertyAddress,
      authorizationDetails: verificationApplications.authorizationDetails,
      submittedAt: verificationApplications.submittedAt,
      user: {
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        phone: users.phone,
      },
    })
    .from(verificationApplications)
    .innerJoin(users, eq(verificationApplications.userId, users.id))
    .where(eq(verificationApplications.status, "pending"))
    .orderBy(verificationApplications.submittedAt);

  if (applications.length === 0) return [];

  // storageKey is deliberately not selected, it never leaves the server
  const documents = await db
    .select({
      id: verificationDocuments.id,
      applicationId: verificationDocuments.applicationId,
      documentType: verificationDocuments.documentType,
      fileName: verificationDocuments.fileName,
      mimeType: verificationDocuments.mimeType,
    })
    .from(verificationDocuments)
    .where(
      inArray(
        verificationDocuments.applicationId,
        applications.map((a) => a.id)
      )
    );

  return applications.map((app) => ({
    ...app,
    documents: documents.filter((d) => d.applicationId === app.id),
  }));
}

export async function getDocumentSignedUrl(
  documentId: string,
  adminId: string
) {
  assertUuid(documentId);

  const [doc] = await db
    .select()
    .from(verificationDocuments)
    .where(eq(verificationDocuments.id, documentId));
  if (!doc) throw httpError(404, "Document not found");

  // Log first: if logging fails, no URL is handed out
  await db.insert(verificationAuditLogs).values({
    applicationId: doc.applicationId,
    documentId: doc.id,
    adminId,
    action: "document_viewed",
  });

  const { data, error } = await supabase.storage
    .from(VERIFICATION_BUCKET)
    .createSignedUrl(doc.storageKey, 60); // valid for 60 seconds

  if (error || !data) throw new Error("Could not create document link");

  return { url: data.signedUrl, mimeType: doc.mimeType, fileName: doc.fileName };
}

// Files are removed first. Rows are deleted only if that succeeded, so a
// failed cleanup never leaves files in the bucket with no record of them.
async function purgeApplicationDocuments(applicationId: string) {
  try {
    const docs = await db
      .select({ storageKey: verificationDocuments.storageKey })
      .from(verificationDocuments)
      .where(eq(verificationDocuments.applicationId, applicationId));

    if (docs.length === 0) return;

    const removed = await deleteVerificationDocuments(
      docs.map((d) => d.storageKey)
    );

    if (!removed) {
      console.error(`Document cleanup failed for application ${applicationId}`);
      return;
    }

    await db
      .delete(verificationDocuments)
      .where(eq(verificationDocuments.applicationId, applicationId));
  } catch (err) {
    console.error(`Document cleanup error for application ${applicationId}`, err);
  }
}

export async function reviewApplication(
  applicationId: string,
  adminId: string,
  decision: "approved" | "rejected",
  rejectionReason?: string
) {
  assertUuid(applicationId);

  if (decision !== "approved" && decision !== "rejected") {
    throw httpError(400, "Decision must be approved or rejected");
  }
  if (decision === "rejected" && !rejectionReason?.trim()) {
    throw httpError(400, "A rejection reason is required");
  }

  const [application] = await db
    .select()
    .from(verificationApplications)
    .where(eq(verificationApplications.id, applicationId));

  if (!application) throw httpError(404, "Application not found");
  if (application.status !== "pending") {
    throw httpError(409, "This application has already been reviewed");
  }

  await db.transaction(async (tx) => {
    await tx
      .update(verificationApplications)
      .set({
        status: decision,
        rejectionReason: decision === "rejected" ? rejectionReason!.trim() : null,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      })
      .where(eq(verificationApplications.id, applicationId));

    await tx
      .update(users)
      .set({ verificationStatus: decision })
      .where(eq(users.id, application.userId));

    await tx.insert(verificationAuditLogs).values({
      applicationId,
      adminId,
      action: decision,
    });
  });

  await purgeApplicationDocuments(applicationId);

  return { id: applicationId, status: decision };
}