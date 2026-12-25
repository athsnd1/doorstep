import type { PendingListing } from "../../types/listings";
import { formatDate, formatNaira } from "../../lib/format";

type Props = {
  listing: PendingListing;
  isSelected: boolean;
  onSelect: (id: string) => void;
};

export default function ListingReviewCard({
  listing,
  isSelected,
  onSelect,
}: Props) {
  const cover = listing.images.find((i) => i.isPrimary) ?? listing.images[0];
  const { owner } = listing;

  const ownerName =
    [owner.firstName, owner.lastName].filter(Boolean).join(" ") ||
    owner.email ||
    "Unnamed owner";

  return (
    <button
      type="button"
      onClick={() => onSelect(listing.id)}
      className={`flex w-full gap-3 rounded-2xl border bg-white p-3 text-left transition cursor-pointer hover:bg-blush/15 ${
        isSelected ? "border-red" : "border-ink/15 hover:border-ink/30"
      }`}
    >
      {cover ? (
        <img
          src={cover.imageUrl}
          alt=""
          className="h-20 w-24 shrink-0 rounded-xl object-cover"
        />
      ) : (
        <div className="h-20 w-24 shrink-0 rounded-xl bg-cream" />
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-grotesk font-semibold text-ink">
          {listing.title}
        </p>
        <p className="truncate text-sm text-ink/70">
          {[listing.neighbourhood, listing.city].filter(Boolean).join(", ")}
        </p>
        <p className="mt-1 text-sm font-medium text-red">
          {formatNaira(listing.price)}/year
        </p>
        <p className="mt-1 truncate text-xs text-ink/50">
          {ownerName} · {formatDate(listing.createdAt)}
        </p>
      </div>
    </button>
  );
}