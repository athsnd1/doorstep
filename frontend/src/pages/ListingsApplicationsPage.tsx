import { useState } from "react";
import { useNavigate } from "react-router";
import { useUser } from "@clerk/react";
import { useMyListings } from "../hooks/useListings";
import MyListingCard from "../components/listings/MyListingCard";

type Filter = "all" | "pending" | "approved" | "rejected";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

export default function ListingsApplicationsPage() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading, isError, refetch } = useMyListings();

  const role = user?.publicMetadata?.role;
  const goCreate = () => navigate(`/dashboard/${role}/create-listing`);

  if (isLoading) {
    return <p className="p-6 text-ink/70">Loading your listings...</p>;
  }

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-ink">Could not load your listings.</p>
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

  const countOf = (f: Filter) =>
    f === "all"
      ? listings.length
      : listings.filter((l) => l.verificationStatus === f).length;

  const visible =
    filter === "all"
      ? listings
      : listings.filter((l) => l.verificationStatus === filter);

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-6">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-grotesk text-2xl font-bold text-ink">
            Applications
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            Track the approval status of the listings you have submitted.
          </p>
        </div>
        <button type="button" onClick={goCreate} className={primaryButton}>
          Create listing
        </button>
      </header>

      {listings.length === 0 ? (
        <div className="rounded-2xl bg-blush p-8 text-center text-ink">
          <p>You have not submitted any listings yet.</p>
          <button
            type="button"
            onClick={goCreate}
            className={`mt-4 ${primaryButton}`}
          >
            Create your first listing
          </button>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap gap-2">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-all hover:scale-95 hover:shadow-none ${
                  filter === value
                    ? "border-red bg-red text-white"
                    : "border-ink/15 bg-white text-ink"
                }`}
              >
                {label} ({countOf(value)})
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="rounded-2xl bg-blush p-6 text-center text-sm text-ink">
              No {filter} listings.
            </p>
          ) : (
            <div className="space-y-3">
              {visible.map((listing) => (
                <MyListingCard
                  key={listing.id}
                  listing={listing}
                  to={`/dashboard/${role}/listings/${listing.id}`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}