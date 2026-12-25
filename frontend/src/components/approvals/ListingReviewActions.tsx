import { useState } from "react";
import { useReviewListing } from "../../hooks/useListings";

type Props = {
  listingId: string;
};

export default function ListingReviewActions({ listingId }: Props) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const { mutate, isPending } = useReviewListing();

  const approve = () => mutate({ listingId, decision: "approved" });

  const reject = () => {
    if (!reason.trim()) return;
    mutate({
      listingId,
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
          maxLength={500}
          rows={4}
          placeholder="Tell the owner what to fix so they can submit again"
          className="w-full rounded-xl border border-ink/20 bg-white p-3 text-sm text-ink outline-none focus:border-red"
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={reject}
            disabled={isPending || !reason.trim()}
            className="rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop disabled:opacity-50 cursor-pointer hover:scale-95 hover:shadow-none transition-all"
          >
            Confirm rejection
          </button>
          <button
            type="button"
            onClick={() => setIsRejecting(false)}
            disabled={isPending}
            className="rounded-xl border-2 border-ink bg-white px-4 py-2 font-medium text-ink shadow-pop cursor-pointer hover:scale-95 hover:shadow-none transition-all"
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
        className="rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop disabled:opacity-50 cursor-pointer hover:scale-95 hover:shadow-none transition-all"
      >
        Approve
      </button>
      <button
        type="button"
        onClick={() => setIsRejecting(true)}
        disabled={isPending}
        className="rounded-xl border-2 border-ink bg-white px-4 py-2 font-medium text-ink shadow-pop disabled:opacity-50 cursor-pointer hover:scale-95 hover:shadow-none transition-all"
      >
        Reject
      </button>
    </div>
  );
}