import { useState } from "react";
import { useReviewApplication } from "../../hooks/useVerification";

type Props = {
  applicationId: string;
};

export default function ReviewActions({ applicationId }: Props) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const { mutate, isPending } = useReviewApplication();

  const approve = () => mutate({ applicationId, decision: "approved" });

  const reject = () => {
    if (!reason.trim()) return;
    mutate({
      applicationId,
      decision: "rejected",
      rejectionReason: reason.trim(),
    });
  };

  if (isRejecting) {
    return (
      <div className="space-y-3">
        <label className="block text-sm font-medium text-ink">
          Reason for rejection
        </label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          placeholder="Tell the applicant what was wrong, so they can fix it and reapply"
          className="w-full rounded-xl border border-ink/20 bg-white p-3 text-sm text-ink outline-none focus:border-red"
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={reject}
            disabled={isPending || !reason.trim()}
            className="rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop disabled:opacity-50"
          >
            Confirm rejection
          </button>
          <button
            type="button"
            onClick={() => setIsRejecting(false)}
            disabled={isPending}
            className="rounded-xl border-2 border-ink bg-white px-4 py-2 font-medium text-ink shadow-pop"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={approve}
        disabled={isPending}
        className="rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop disabled:opacity-50"
      >
        Approve
      </button>
      <button
        type="button"
        onClick={() => setIsRejecting(true)}
        disabled={isPending}
        className="rounded-xl border-2 border-ink bg-white px-4 py-2 font-medium text-ink shadow-pop disabled:opacity-50"
      >
        Reject
      </button>
    </div>
  );
}