import { useState } from "react";
import { useNavigate } from "react-router";
import { useUser } from "@clerk/react";
import { useDeleteListing, useMyListings } from "../hooks/useListings";
import ListingManageCard from "../components/listings/ListingManageCard";
import ConfirmDialog from "../components/ConfirmDialog";
import type { MyListing } from "../types/listings";

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

export default function MyListingsPage() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { data, isLoading, isError, refetch } = useMyListings();
  const { mutate: remove, isPending: isDeleting } = useDeleteListing();
  const [toDelete, setToDelete] = useState<MyListing | null>(null);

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

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-6">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-grotesk text-2xl font-bold text-ink">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-ink/70">
            {listings.length === 0
              ? "You have not created any listings yet."
              : `${listings.length} ${listings.length === 1 ? "listing" : "listings"}`}
          </p>
        </div>
        <button type="button" onClick={goCreate} className={primaryButton}>
          Create listing
        </button>
      </header>

      {listings.length === 0 ? (
        <div className="rounded-2xl bg-blush p-8 text-center text-ink">
          <p>Your listings will show here once you create them.</p>
          <button
            type="button"
            onClick={goCreate}
            className={`mt-4 ${primaryButton}`}
          >
            Create your first listing
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => (
            <ListingManageCard
              key={listing.id}
              listing={listing}
              to={`/dashboard/${role}/listings/${listing.id}`}
              onDelete={setToDelete}
            />
          ))}
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this listing?"
          message={`"${toDelete.title}" and all of its photos will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete"
          isPending={isDeleting}
          onCancel={() => setToDelete(null)}
          onConfirm={() =>
            remove(toDelete.id, { onSettled: () => setToDelete(null) })
          }
        />
      )}
    </div>
  );
}