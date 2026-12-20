import { BadgeCheck, Clock, ShieldAlert } from "lucide-react";
import type { MyVerificationStatus } from "../../types/verification";

type Application = NonNullable<MyVerificationStatus["application"]>;

const CONFIG = {
  approved: {
    icon: BadgeCheck,
    title: "You are verified",
    text: "Your verified badge now shows on your listings.",
  },
  pending: {
    icon: Clock,
    title: "Application under review",
    text: "Our team is reviewing your documents. You will be verified once they are approved.",
  },
  rejected: {
    icon: ShieldAlert,
    title: "Application rejected",
    text: "Fix the issue and submit new documents below.",
  },
} as const;

function formatDate(value: string | null) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-ink/50">{label}</span>
      <span className="text-right text-ink">{value}</span>
    </div>
  );
}

export default function VerificationSummary({
  application,
}: {
  application: Application;
}) {
  const { icon: Icon, title, text } = CONFIG[application.status];
  const submitted = formatDate(application.submittedAt);
  const reviewed = formatDate(application.reviewedAt);

  return (
    <div className="rounded-2xl border border-ink/15 bg-white p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush text-red">
          <Icon size={20} />
        </span>
        <div>
          <h2 className="font-grotesk text-lg font-bold text-ink">{title}</h2>
          <p className="text-sm text-ink/70">{text}</p>
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-ink/10 pt-4">
        {submitted && <Row label="Submitted" value={submitted} />}
        {reviewed && <Row label="Reviewed" value={reviewed} />}
        {application.status === "rejected" && application.rejectionReason && (
          <Row label="Reason" value={application.rejectionReason} />
        )}
      </div>

      {application.status !== "pending" && (
        <p className="mt-4 text-xs text-ink/50">
          Your documents were deleted after review.
        </p>
      )}
    </div>
  );
}