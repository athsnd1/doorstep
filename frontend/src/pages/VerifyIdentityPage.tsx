import { useState } from "react";
import { useUser } from "@clerk/react";
import {
  useMyVerification,
  useSubmitApplication,
} from "../hooks/useVerification";
import DocumentPicker from "../components/verification/DocumentPicker";
import type { DocumentDraft } from "../types/verification";
import { useMyProfile } from "../hooks/useProfile";
import VerificationSummary from "../components/verification/VerificationSummary";
import LoadingPage from "./LoadingPage";

const inputClass =
  "w-full rounded-xl border border-ink/20 bg-white p-3 text-sm text-ink outline-none focus:border-red";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1 block text-sm font-medium text-ink">{children}</label>
  );
}

export default function VerifyIdentityPage() {
  const { user, isLoaded } = useUser();
  const { mutate, isPending } = useSubmitApplication();

  const [agencyName, setAgencyName] = useState("");
  const [agencyAddress, setAgencyAddress] = useState("");
  const [agencyPhone, setAgencyPhone] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [authorizationDetails, setAuthorizationDetails] = useState("");
  const [documents, setDocuments] = useState<DocumentDraft[]>([]);
  const [error, setError] = useState("");
  const { data: status, isLoading: statusLoading } = useMyVerification();
  const { data: profile } = useMyProfile();
  const [phone, setPhone] = useState<string | null>(null);
  const phoneValue = phone ?? profile?.phone ?? "";

  if (!isLoaded || statusLoading) {
    return <LoadingPage />;
  }

  const role = user?.publicMetadata?.role;

  if (role !== "agent" && role !== "landlord") {
    return (
      <div className="mx-auto max-w-xl p-6">
        <div className="rounded-2xl bg-blush p-8 text-center text-ink">
          Identity verification is only for agents and landlords.
        </div>
      </div>
    );
  }

  const application = status?.application;

  const canApply = !application || application.status === "rejected";

  const isAgent = role === "agent";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!phoneValue.trim()) {
      return setError("Phone number is required");
    }

    if (isAgent && !agencyName.trim()) {
      return setError("Agency name is required");
    }
    if (!isAgent && !propertyAddress.trim()) {
      return setError("Property address is required");
    }
    if (documents.length === 0) {
      return setError("Add at least one document");
    }
    if (!documents.some((d) => d.documentType === "government_id")) {
      return setError("A government ID is required");
    }

    mutate({
      phone: phoneValue,
      agencyName,
      agencyAddress,
      agencyPhone,
      propertyAddress,
      authorizationDetails,
      documents,
    });
  };

  return (
    <div className="mx-auto max-w-xl p-4 md:p-6">
      <header className="mb-6">
        <h1 className="font-grotesk text-2xl font-bold text-ink">
          {canApply ? "Verify your identity" : "Verification"}
        </h1>
        {canApply && (
          <p className="mt-1 text-sm text-ink/70">
            Verified {isAgent ? "agents" : "landlords"} get a badge on their
            listings. Your documents are only seen by our admins and are
            deleted once your application has been reviewed.
          </p>
        )}
      </header>

      {application && (
        <div className="mb-5">
          <VerificationSummary application={application} />
        </div>
      )}

      {canApply && <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-white p-5 border border-ink/15">
        <div>
          <Label>Your phone number</Label>
          <input
            type="tel"
            inputMode="tel"
            value={phoneValue}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0803 123 4567"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-ink/50">
            Students will see this number on your listings so they can contact you.
          </p>
        </div>
        
        {isAgent ? (
          <>
            <div>
              <Label>Agency name</Label>
              <input
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <Label>Agency address (optional)</Label>
              <input
                value={agencyAddress}
                onChange={(e) => setAgencyAddress(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <Label>Agency phone (optional)</Label>
              <input
                value={agencyPhone}
                onChange={(e) => setAgencyPhone(e.target.value)}
                className={inputClass}
              />
            </div>
          </>
        ) : (
          <div>
            <Label>Property address</Label>
            <input
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        <div>
          <Label>Additional details (optional)</Label>
          <textarea
            value={authorizationDetails}
            onChange={(e) => setAuthorizationDetails(e.target.value)}
            rows={3}
            placeholder={
              isAgent
                ? "For example, which landlords you act for"
                : "For example, how you own or manage the property"
            }
            className={inputClass}
          />
        </div>

        <div>
          <Label>Documents</Label>
          <DocumentPicker documents={documents} onChange={setDocuments} />
        </div>

        {error && <p className="text-sm text-red">{error}</p>}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl border-2 border-ink bg-red px-4 py-3 font-medium text-white shadow-pop disabled:opacity-50"
        >
          {isPending ? "Submitting..." : "Submit for verification"}
        </button>
      </form>}
    </div>
  );
}