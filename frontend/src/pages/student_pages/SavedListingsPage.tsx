import { useNavigate } from "react-router";
import { useSavedListings } from "../../hooks/useListings";
import ListingCard from "../../components/ListingCard";
import LoadingPage from "../LoadingPage";
import ErrorPage from "../ErrorPage";
import EmptyState from "../../components/EmptyState";
import PageInfo from "../../components/PageInfo";
import { Heart } from "lucide-react";

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

export default function SavedListingsPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useSavedListings();

  if (isLoading) {
    return <LoadingPage />;
  }

  if (isError) {
    return (
      <ErrorPage
        message="Could not load your saved listings."
        onRetry={() => refetch()}
      />
    );
  }

  const listings = data ?? [];

  return (
    <div className="mx-auto max-w-6xl p-4 font-grotesk md:p-6">
      <PageInfo
        title="Saved Listings"
        description={
          listings.length === 0
            ? "Listings you save will show here."
            : `${listings.length} saved`
        }
      />

      {listings.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="You have not saved any listings yet"
          action={
            <button
              type="button"
              onClick={() => navigate("/dashboard/student/listings")}
              className={primaryButton}
            >
              Browse listings
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              to={`/dashboard/student/listings/${listing.id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}