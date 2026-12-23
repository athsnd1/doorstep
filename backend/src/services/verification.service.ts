import { eq, desc } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  users,
  verificationApplications,
  verificationDocuments,
  verificationDocumentTypeEnum,
} from "../db/schema.js";
import {
  uploadVerificationDocument,
  deleteVerificationDocuments,
} from "./storage.service.js";
import { normalizeNigerianPhone } from "./users.service.js";

type DocumentType = (typeof verificationDocumentTypeEnum.enumValues)[number];

const httpError = (status: number, message: string) =>
  Object.assign(new Error(message), { status });

type SubmitInput = {
  clerkId: string;
  body: Record<string, any>;
  files: Express.Multer.File[];
};

export async function submitVerificationApplication({
  clerkId,
  body,
  files,
}: SubmitInput) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "User not found");
  if (user.role !== "agent" && user.role !== "landlord") {
    throw httpError(403, "Only agents and landlords can apply for verification");
  }

  // Block a new application if one is pending or already approved
  const [latest] = await db
    .select()
    .from(verificationApplications)
    .where(eq(verificationApplications.userId, user.id))
    .orderBy(desc(verificationApplications.submittedAt))
    .limit(1);

  if (latest && (latest.status === "pending" || latest.status === "approved")) {
    throw httpError(409, `You already have a ${latest.status} application`);
  }

  // Validate documents
  if (files.length === 0) throw httpError(400, "Upload at least one document");

  const types = ([] as string[]).concat(body.documentTypes ?? []);
  if (types.length !== files.length) {
    throw httpError(400, "Each document needs a document type");
  }

  const validTypes = verificationDocumentTypeEnum.enumValues as readonly string[];
  if (!types.every((t) => validTypes.includes(t))) {
    throw httpError(400, "Invalid document type");
  }
  if (!types.includes("government_id")) {
    throw httpError(400, "A government ID is required");
  }

  // Validate fields by role
  if (user.role === "agent" && !body.agencyName) {
    throw httpError(400, "Agency name is required");
  }
  if (user.role === "landlord" && !body.propertyAddress) {
    throw httpError(400, "Property address is required");
  }

  // Contact number: use the one in the form, else the one already saved
  let phone = user.phone;
  if (typeof body.phone === "string" && body.phone.trim()) {
    const normalized = normalizeNigerianPhone(body.phone);
    if (!normalized) {
      throw httpError(400, "Enter a valid Nigerian mobile number, e.g. 0803 123 4567");
    }
    phone = normalized;
  }
  if (!phone) throw httpError(400, "A phone number is required");

  // Upload files first, remember the keys so we can clean up on failure
  const uploaded: Awaited<ReturnType<typeof uploadVerificationDocument>>[] = [];
  try {
    for (const file of files) {
      uploaded.push(await uploadVerificationDocument(file, user.id));
    }

    return await db.transaction(async (tx) => {
      const [application] = await tx
        .insert(verificationApplications)
        .values({
          userId: user.id,
          applicantType: user.role as "agent" | "landlord",
          agencyName: body.agencyName || null,
          agencyAddress: body.agencyAddress || null,
          agencyPhone: body.agencyPhone || null,
          propertyAddress: body.propertyAddress || null,
          authorizationDetails: body.authorizationDetails || null,
        })
        .returning();

      await tx.insert(verificationDocuments).values(
        uploaded.map((doc, i) => ({
          applicationId: application.id,
          documentType: types[i] as DocumentType,
          fileName: doc.fileName,
          storageKey: doc.storageKey,
          mimeType: doc.mimeType,
        }))
      );

      await tx
        .update(users)
        .set({ verificationStatus: "pending", phone })
        .where(eq(users.id, user.id));

      return application;
    });
  } catch (err) {
    await deleteVerificationDocuments(uploaded.map((d) => d.storageKey));
    throw err;
  }
}

export async function getMyVerificationStatus(clerkId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, clerkId));

  if (!user) throw httpError(404, "User not found");

  const [latest] = await db
    .select({
      id: verificationApplications.id,
      status: verificationApplications.status,
      rejectionReason: verificationApplications.rejectionReason,
      submittedAt: verificationApplications.submittedAt,
      reviewedAt: verificationApplications.reviewedAt,
    })
    .from(verificationApplications)
    .where(eq(verificationApplications.userId, user.id))
    .orderBy(desc(verificationApplications.submittedAt))
    .limit(1);

  return { application: latest ?? null };
}