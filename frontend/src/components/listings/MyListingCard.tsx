import type { MyListing } from "../../types/listings";
import { PROPERTY_TYPE_LABELS } from "../../config/listing";
import { formatDate, formatNaira } from "../../lib/format";
import ListingStatusBadge from "./ListingStatusBadge";
import { Link } from "react-router";

export default function MyListingCard({ listing, to }: { listing: MyListing; to: string }) {
  const location = [listing.neighbourhood, listing.city]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      to={to}
      className="block cursor-pointer rounded-2xl border border-ink/15 bg-white p-3 transition-all hover:-translate-y-0.5 hover:border-ink/30"
    >
      <div className="flex gap-3">
        {listing.coverImageUrl ? (
          <img
            src={listing.coverImageUrl}
            alt=""
            className="h-20 w-24 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="h-20 w-24 shrink-0 rounded-xl bg-cream" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate font-grotesk font-semibold text-ink">
              {listing.title}
            </p>
            <ListingStatusBadge status={listing.verificationStatus} />
          </div>

          <p className="truncate text-sm text-ink/70">
            {PROPERTY_TYPE_LABELS[listing.type]}
            {location ? ` · ${location}` : ""}
          </p>
          <p className="mt-1 text-sm font-medium text-red">
            {formatNaira(listing.price)}/year
          </p>
          <p className="mt-1 text-xs text-ink/50">
            Submitted {formatDate(listing.createdAt)}
            {listing.reviewedAt
              ? ` · Reviewed ${formatDate(listing.reviewedAt)}`
              : ""}
          </p>
        </div>
      </div>

      {listing.verificationStatus === "rejected" && listing.rejectionReason && (
        <div className="mt-3 rounded-xl bg-blush p-3 text-sm text-ink">
          <p className="font-semibold">Why it was rejected</p>
          <p className="mt-1">{listing.rejectionReason}</p>
        </div>
      )}
    </Link>
  );
}