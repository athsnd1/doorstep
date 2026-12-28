import { Link } from "react-router";
import Stars from "./Stars";
import { timeAgo } from "../../lib/format";
import type { ReviewWithListing } from "../../types/review";

type Props = {
  review: ReviewWithListing;
  to: string;
};

export default function ReviewCard({ review, to }: Props) {
  const name =
    [review.reviewerFirstName, review.reviewerLastName]
      .filter(Boolean)
      .join(" ") || "Anonymous";

  return (
    <Link
      to={to}
      className="block rounded-2xl border border-ink/15 bg-white p-4 transition-all hover:border-ink hover:shadow-pop"
    >
      <p className="font-grotesk font-semibold text-ink">
        {review.listingTitle}
      </p>

      <div className="mt-2 flex items-center justify-between gap-2">
        <Stars value={review.rating} />
        <p className="text-xs text-ink/50">{timeAgo(review.createdAt)}</p>
      </div>

      <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm text-ink/80">
        {review.comment ?? "No comment left."}
      </p>

      <div className="mt-4 flex items-center gap-2 border-t border-ink/10 pt-3">
        {review.reviewerImageUrl ? (
          <img
            src={review.reviewerImageUrl}
            alt=""
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-sm font-medium text-red">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <p className="text-sm text-ink/70">{name}</p>
      </div>
    </Link>
  );
}
