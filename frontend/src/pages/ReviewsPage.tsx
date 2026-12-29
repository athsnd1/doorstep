import { useAllReviews } from "../hooks/useAllReviews";
import { useAuth } from "../auth/useAuth";
import LoadingPage from "./LoadingPage";
import ReviewCard from "../components/reviews/ReviewCard";

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

export default function ReviewsPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useAllReviews();

  if (isLoading) {
    return <LoadingPage />;
  }

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-ink">Could not load reviews.</p>
        <button type="button" onClick={() => refetch()} className={`mt-3 ${primaryButton}`}>
          Try again
        </button>
      </div>
    );
  }

  const reviews = data ?? [];
  const isStudent = user?.role === "student";

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-6">
      <header className="mb-6">
        <h1 className="font-grotesk text-2xl font-bold text-ink">Reviews</h1>
        <p className="mt-1 text-sm text-ink/70">
          {isStudent ? "Reviews you have written" : "Reviews on your listings"}
          {" · "}
          {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
        </p>
      </header>
      {reviews.length === 0 ? (
        <div className="rounded-2xl bg-blush p-8 text-center text-ink">
          <p>
            {isStudent
              ? "Reviews you write will show here."
              : "Reviews on your listings will show here."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              to={`/dashboard/${user?.role}/listings/${review.listingId}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
