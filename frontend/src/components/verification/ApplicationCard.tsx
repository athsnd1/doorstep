import type { PendingApplication } from "../../types/verification.ts";

type Props = {
  application: PendingApplication;
  isSelected: boolean;
  onSelect: (id: string) => void;
};

export default function ApplicationCard({
  application,
  isSelected,
  onSelect,
}: Props) {
  const { user } = application;

  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "Unnamed applicant";

  const detail =
    application.applicantType === "agent"
      ? application.agencyName
      : application.propertyAddress;

  const submitted = new Date(application.submittedAt).toLocaleDateString(
    "en-NG",
    { day: "numeric", month: "short", year: "numeric" }
  );

  const count = application.documents.length;

  return (
    <button
      type="button"
      onClick={() => onSelect(application.id)}
      className={`w-full rounded-2xl border bg-white p-4 text-left transition cursor-pointer hover:bg-blush/15 ${
        isSelected ? "border-red" : "border-ink/10 hover:border-ink/30"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-grotesk font-semibold text-ink">{fullName}</p>
        <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-xs font-medium capitalize text-red">
          {application.applicantType}
        </span>
      </div>

      {detail && <p className="mt-1 text-sm text-ink/70">{detail}</p>}

      <p className="mt-3 text-xs text-ink/50">
        Submitted {submitted} · {count} {count === 1 ? "document" : "documents"}
      </p>
    </button>
  );
}