import { useNavigate } from "react-router";
import { useSavedListings } from "../../hooks/useListings";
import ListingCard from "../../components/ListingCard";

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

export default function SavedListingsPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useSavedListings();

  if (isLoading) {
    return <p className="p-6 text-ink/70">Loading saved listings...</p>;
  }

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-ink">Could not load your saved listings.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className={`mt-3 ${primaryButton}`}
        >
          Try again
        </button>
      </div>
    );
  }

  const listings = data ?? [];

  return (
    <div className="mx-auto max-w-6xl p-4 font-grotesk md:p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-ink md:text-3xl">
          Saved Listings
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          {listings.length === 0
            ? "Listings you save will show here."
            : `${listings.length} saved`}
        </p>
      </header>

      {listings.length === 0 ? (
        <div className="rounded-2xl bg-blush p-8 text-center text-ink">
          <p>You have not saved any listings yet.</p>
          <button
            type="button"
            onClick={() => navigate("/dashboard/student/listings")}
            className={`mt-4 ${primaryButton}`}
          >
            Browse listings
          </button>
        </div>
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