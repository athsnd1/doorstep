import { isAxiosError } from "axios";
import { useMyProfile } from "../hooks/useProfile";
import PhoneForm from "../components/profile/PhoneForm";
import type { ProfileVerification, UserRole } from "../types/profile";
import LoadingPage from "./LoadingPage";

const ROLE_LABELS: Record<UserRole, string> = {
  student: "Student",
  agent: "Agent",
  landlord: "Landlord",
  admin: "Admin",
};

const VERIFICATION_TEXT: Record<ProfileVerification, string> = {
  not_submitted: "Not submitted. Open the Verify identity page to get started.",
  pending: "Under review.",
  approved: "Verified.",
  rejected: "Rejected. Open the Verify identity page to submit again.",
};

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-ink/50">{label}</p>
      <p className="text-sm text-ink">{value}</p>
    </div>
  );
}

export default function PersonalInfoPage() {
  const { data, isLoading, isError, error, refetch } = useMyProfile();

  if (isLoading) {
    return <LoadingPage />;
  }

  if (isError || !data) {
    const stillSettingUp =
      isAxiosError(error) && error.response?.status === 404;

    return (
      <div className="space-y-3">
        <p className="text-sm text-ink">
          {stillSettingUp
            ? "Setting up your profile. This can take a few seconds."
            : "Could not load your details."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-xl border-2 border-ink bg-red px-4 py-2 text-sm font-medium text-white shadow-pop cursor-pointer hover:scale-98 hover:shadow-none transition-all"
        >
          Try again
        </button>
      </div>
    );
  }

  const { role, phone, verification } = data;

  const fullName =
    [data.firstName, data.lastName].filter(Boolean).join(" ") || "Not set";

  const isAdmin = role === "admin";
  const isListingRole = role === "agent" || role === "landlord";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-grotesk text-xl font-bold text-ink">
          Personal Information
        </h2>
        <p className="mt-1 text-sm text-ink/70">
          Manage your Doorstep profile details.
        </p>
      </div>

      {!phone && !isAdmin && (
        <div className="rounded-2xl bg-blush p-4 text-sm text-ink">
          Add a phone number so people can contact you.
        </div>
      )}

      <section className="space-y-4">
        <ReadOnlyField label="Name" value={fullName} />
        <ReadOnlyField label="Email" value={data.email ?? "Not set"} />
        {role && <ReadOnlyField label="Role" value={ROLE_LABELS[role]} />}
        <p className="text-xs text-ink/50">
          Name and email are managed in the Profile tab.
        </p>
      </section>

      <section>
        <PhoneForm
          phone={phone}
          isOptional={isAdmin}
          showListingNote={isListingRole}
        />
      </section>

      {isListingRole && verification && (
        <section>
          <ReadOnlyField
            label="Verification"
            value={VERIFICATION_TEXT[verification]}
          />
        </section>
      )}
    </div>
  );
}