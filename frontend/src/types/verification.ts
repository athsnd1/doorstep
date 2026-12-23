export type PendingDocument = {
  id: string;
  applicationId: string;
  documentType: string;
  fileName: string;
  mimeType: string;
};

export type PendingApplication = {
  id: string;
  applicantType: "agent" | "landlord";
  agencyName: string | null;
  agencyAddress: string | null;
  agencyPhone: string | null;
  propertyAddress: string | null;
  authorizationDetails: string | null;
  submittedAt: string;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
  };
  documents: PendingDocument[];
};

export type DocumentLink = {
  url: string;
  mimeType: string;
  fileName: string;
};

export type ReviewDecision = "approved" | "rejected";

export type ReviewApplicationInput = {
  applicationId: string;
  decision: ReviewDecision;
  rejectionReason?: string;
};

export type VerificationDocumentType =
  | "government_id"
  | "ownership_document"
  | "authorization_letter"
  | "business_document"
  | "other";

export type DocumentDraft = {
  id: string;
  file: File;
  documentType: VerificationDocumentType;
};

export type SubmitApplicationInput = {
  agencyName?: string;
  agencyAddress?: string;
  agencyPhone?: string;
  propertyAddress?: string;
  authorizationDetails?: string;
  documents: DocumentDraft[];
  phone?: string;
};

export type MyVerificationStatus = {
  application: {
    id: string;
    status: "pending" | "approved" | "rejected";
    rejectionReason: string | null;
    submittedAt: string;
    reviewedAt: string | null;
  } | null;
};