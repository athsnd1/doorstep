import { useState } from "react";
import { usePendingListings } from "@/hooks/useListings";
import ListingReviewCard from "@/components/approvals/ListingReviewCard";
import ListingReviewDetail from "@/components/approvals/ListingReviewDetail";
import LoadingPage from "../LoadingPage";
import EmptyState from "@/components/EmptyState";

export default function ApprovalsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, isLoading, isError, refetch } = usePendingListings();

  if (isLoading) {
    return <LoadingPage />;
  }

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-ink">Could not load listings.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop"
        >
          Try again
        </button>
      </div>
    );
  }

  const listings = data ?? [];

  // After a decision the listing leaves the pending list, so this becomes undefined
  const selected = listings.find((l) => l.id === selectedId);

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-6">
      <header className="mb-6">
        <h1 className="font-grotesk text-2xl font-bold text-ink">
          Listing approvals
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          {listings.length === 0
            ? "Nothing waiting for review."
            : `${listings.length} pending`}
        </p>
      </header>

      {listings.length === 0 ? (
        <EmptyState 
          title="All caught up"
          description="New listings will show here"
        />
      ) : (
        <div className="lg:grid lg:grid-cols-[380px_1fr] lg:items-start lg:gap-6">
          <div className={`space-y-3 ${selected ? "hidden lg:block" : ""}`}>
            {listings.map((listing) => (
              <ListingReviewCard
                key={listing.id}
                listing={listing}
                isSelected={listing.id === selectedId}
                onSelect={setSelectedId}
              />
            ))}
          </div>

          {selected ? (
            <ListingReviewDetail
              key={selected.id}
              listing={selected}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="hidden rounded-2xl bg-blush p-8 text-center text-ink lg:block">
              Select a listing to review it.
            </div>
          )}
        </div>
      )}
    </div>
  );
}