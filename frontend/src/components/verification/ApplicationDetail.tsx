import { useState } from "react";
import { useOpenDocument } from "../../hooks/useVerification";
import type {
  DocumentLink,
  PendingApplication,
} from "../../types/verification";
import DocumentViewer from "./DocumentViewer";
import ReviewActions from "./ReviewActions";

const DOCUMENT_LABELS: Record<string, string> = {
  government_id: "Government ID",
  ownership_document: "Ownership document",
  authorization_letter: "Authorization letter",
  business_document: "Business document",
  other: "Other document",
};

type Props = {
  application: PendingApplication;
  onBack: () => void;
};

function Field({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-ink/50">{label}</p>
      <p className="text-sm text-ink">{value}</p>
    </div>
  );
}

export default function ApplicationDetail({ application, onBack }: Props) {
  const [openDoc, setOpenDoc] = useState<DocumentLink | null>(null);
  const { mutate, isPending, variables } = useOpenDocument();

  const { user } = application;
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "Unnamed applicant";

  // Fetch a fresh 60-second link every time a document is opened
  const openDocument = (documentId: string) => {
    mutate(documentId, { onSuccess: (link) => setOpenDoc(link) });
  };

  return (
    <div className="rounded-2xl bg-white p-5 border border-ink/15">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-sm font-medium text-red lg:hidden"
      >
        ← Back to list
      </button>

      <div className="flex items-start justify-between gap-3">
        <h2 className="font-grotesk text-xl font-bold text-ink">{fullName}</h2>
        <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-xs font-medium capitalize text-red">
          {application.applicantType}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Email" value={user.email} />
        <Field label="Phone" value={user.phone} />
        <Field label="Agency name" value={application.agencyName} />
        <Field label="Agency address" value={application.agencyAddress} />
        <Field label="Agency phone" value={application.agencyPhone} />
        <Field label="Property address" value={application.propertyAddress} />
      </div>

      {application.authorizationDetails && (
        <div className="mt-4">
          <Field
            label="Additional details"
            value={application.authorizationDetails}
          />
        </div>
      )}

      <div className="mt-6">
        <h3 className="mb-2 font-grotesk font-semibold text-ink">Documents</h3>
        <ul className="space-y-2">
          {application.documents.map((doc) => (
            <li
              key={doc.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-cream p-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">
                  {DOCUMENT_LABELS[doc.documentType] ?? doc.documentType}
                </p>
                <p className="truncate text-xs text-ink/50">{doc.fileName}</p>
              </div>
              <button
                type="button"
                onClick={() => openDocument(doc.id)}
                disabled={isPending}
                className="shrink-0 rounded-xl border-2 border-ink bg-white px-3 py-1 text-sm font-medium text-ink shadow-pop disabled:opacity-50"
              >
                {isPending && variables === doc.id ? "Opening..." : "View"}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 border-t border-ink/10 pt-5">
        <ReviewActions applicationId={application.id} />
      </div>

      {openDoc && (
        <DocumentViewer document={openDoc} onClose={() => setOpenDoc(null)} />
      )}
    </div>
  );
}