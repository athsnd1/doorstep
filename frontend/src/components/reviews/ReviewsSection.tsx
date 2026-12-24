import { Star } from "lucide-react";
import { useReviews } from "../../hooks/useReviews";
import { timeAgo } from "../../lib/format";
import ReviewForm from "./ReviewForm";
import Stars from "./Stars";

type Props = {
  listingId: string;
  isStudent: boolean;
};

export default function ReviewsSection({ listingId, isStudent }: Props) {
  const { data, isLoading, isError, refetch } = useReviews(listingId);

  const mine = data?.reviews.find((r) => r.isMine);

  return (
    <section className="mt-6 rounded-2xl border border-ink/15 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-grotesk font-semibold text-ink">Reviews</h2>

        {data && data.summary.count > 0 && (
          <p className="flex items-center gap-1.5 text-sm text-ink">
            <Star size={16} fill="currentColor" className="text-red" />
            <span className="font-medium">
              {data.summary.average.toFixed(1)}
            </span>
            <span className="text-ink/50">
              ({data.summary.count}{" "}
              {data.summary.count === 1 ? "review" : "reviews"})
            </span>
          </p>
        )}
      </div>

      {isLoading && (
        <p className="mt-3 text-sm text-ink/70">Loading reviews...</p>
      )}

      {isError && (
        <div className="mt-3">
          <p className="text-sm text-ink">Could not load reviews.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 text-sm font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none"
          >
            Try again
          </button>
        </div>
      )}

      {data && (
        <>
          {isStudent && (
            <div className="mt-4 rounded-xl bg-cream p-4">
              <p className="mb-3 text-sm font-medium text-ink">
                {mine ? "Your review" : "Rate this listing"}
              </p>
              <ReviewForm
                key={mine?.updatedAt ?? "new"}
                listingId={listingId}
                existing={mine}
              />
            </div>
          )}

          {data.reviews.length === 0 ? (
            <p className="mt-4 text-sm text-ink/70">
              {isStudent
                ? "No reviews yet. Be the first to review this listing."
                : "No reviews yet."}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/10">
              {data.reviews.map((review) => (
                <li key={review.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink">
                      {review.reviewer}
                      {review.isMine && (
                        <span className="ml-2 rounded-full bg-blush px-2 py-0.5 text-xs font-medium text-red">
                          You
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-ink/50">
                      {timeAgo(review.createdAt)}
                    </p>
                  </div>
                  <div className="mt-1">
                    <Stars value={review.rating} />
                  </div>
                  {review.comment && (
                    <p className="mt-2 whitespace-pre-line text-sm text-ink/80">
                      {review.comment}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}