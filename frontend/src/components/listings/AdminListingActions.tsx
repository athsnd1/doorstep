import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useChangeListingStatus } from "@/hooks/useChangeListingStatus";
import { useAdminDeleteListing } from "@/hooks/useAdminDeleteListing";

const button =
  "cursor-pointer rounded-xl border-2 border-ink px-4 py-2 font-medium shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50";

type Props = {
  listingId: string;
  status: "not_required" | "pending" | "approved" | "rejected";
  rejectionReason: string | null;
};

export default function AdminListingActions({ listingId, status, rejectionReason }: Props) {
  const [mode, setMode] = useState<"revoke" | "delete" | null>(null);
  const [reason, setReason] = useState("");
  const navigate = useNavigate();
  const { mutate: changeStatus, isPending: isChanging } = useChangeListingStatus();
  const { mutate: remove, isPending: isDeleting } = useAdminDeleteListing();
  const busy = isChanging || isDeleting;

  const close = () => {
    setMode(null);
    setReason("");
  };

  return (
    <div className="mb-5 space-y-3 rounded-2xl border border-ink/15 bg-white p-4">
      <p className="text-sm font-semibold capitalize text-ink">Admin · {status}</p>
      {rejectionReason && <p className="text-sm text-ink/70">Reason: {rejectionReason}</p>}

      {mode === "revoke" && (
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={500}
          rows={3}
          aria-label="Reason for revoking approval"
          placeholder="Why are you revoking this approval?"
          className="w-full rounded-xl border border-ink/20 p-3 text-sm outline-none focus:border-red"
        />
      )}
      {mode === "delete" && (
        <p className="text-sm text-red">
          This permanently removes the listing, its photos and reviews.
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {mode === null ? (
          <>
            {status === "approved" && (
              <button type="button" disabled={busy} onClick={() => setMode("revoke")} className={`${button} bg-white`}>
                Revoke approval
              </button>
            )}
            {status === "rejected" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => changeStatus({ listingId, decision: "approved" })}
                className={`${button} bg-white`}
              >
                Approve
              </button>
            )}
            {status === "pending" && (
              <Link to="/dashboard/admin/approvals" className={`${button} bg-white`}>
                Review in Approvals
              </Link>
            )}
            <button type="button" disabled={busy} onClick={() => setMode("delete")} className={`${button} bg-red text-white`}>
              Delete
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={busy || (mode === "revoke" && !reason.trim())}
              onClick={() => {
                if (mode === "delete") {
                  remove(listingId, {
                    onSuccess: () => navigate("/dashboard/admin/listings"),
                  });
                } else {
                  changeStatus(
                    { listingId, decision: "rejected", rejectionReason: reason.trim() },
                    { onSuccess: close },
                  );
                }
              }}
              className={`${button} bg-red text-white`}
            >
              {mode === "delete" ? "Confirm delete" : "Confirm revoke"}
            </button>
            <button type="button" disabled={busy} onClick={close} className={`${button} bg-white`}>
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}