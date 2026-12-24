import { useState } from "react";
import { useDeleteReview, useSaveReview } from "../../hooks/useReviews";
import ConfirmDialog from "../ConfirmDialog";
import StarPicker from "./StarPicker";
import type { Review } from "../../types/review";

type Props = {
  listingId: string;
  existing?: Review;
};

export default function ReviewForm({ listingId, existing }: Props) {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { mutate: save, isPending } = useSaveReview();
  const { mutate: remove, isPending: isDeleting } = useDeleteReview();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!rating) return setError("Choose a rating from 1 to 5");

    save({ listingId, rating, comment });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <StarPicker value={rating} onChange={setRating} />

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="Share what it was like (optional)"
        className="w-full rounded-xl border border-ink/20 bg-white p-3 text-sm text-ink outline-none focus:border-red"
      />

      {error && <p className="text-sm text-red">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50"
        >
          {isPending
            ? "Saving..."
            : existing
              ? "Update review"
              : "Submit review"}
        </button>

        {existing && (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            disabled={isPending}
            className="cursor-pointer rounded-xl border-2 border-ink bg-white px-4 py-2 font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50"
          >
            Delete
          </button>
        )}
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete your review?"
          message="Your rating and comment will be removed from this listing."
          confirmLabel="Delete"
          isPending={isDeleting}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() =>
            remove(listingId, { onSettled: () => setConfirmDelete(false) })
          }
        />
      )}
    </form>
  );
}