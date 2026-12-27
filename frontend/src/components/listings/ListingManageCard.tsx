import { Trash2 } from "lucide-react";
import { useUpdateListing } from "../../hooks/useListings";
import { AVAILABILITY_LABELS, PROPERTY_TYPE_LABELS } from "../../config/listing";
import { formatNaira } from "../../lib/format";
import type { Availability, MyListing } from "../../types/listings";
import ListingStatusBadge from "./ListingStatusBadge";
import { Link } from "react-router";
import RatingBadge from "./RatingBadge";

type Props = {
  listing: MyListing;
  to: string;
  onDelete: (listing: MyListing) => void;
};

export default function ListingManageCard({ listing, to, onDelete }: Props) {
  const { mutate, isPending } = useUpdateListing();

  const location = [listing.neighbourhood, listing.city]
    .filter(Boolean)
    .join(", ");

  // "Sold" is only shown if the listing already has it
  const options: Availability[] = ["available", "rented", "unavailable"];
  if (listing.availability === "sold") options.push("sold");

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/15 bg-white transition-all hover:-translate-y-0.5 hover:border-ink/30">
      <Link to={to} className="relative block cursor-pointer">
        {listing.coverImageUrl ? (
          <img
            src={listing.coverImageUrl}
            alt=""
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="aspect-[4/3] w-full bg-cream" />
        )}
        <div className="absolute left-3 top-3">
          <ListingStatusBadge status={listing.verificationStatus} />
          
        </div>
      </Link>

      <div className="p-4">
        <Link to={to} className="block cursor-pointer">
          <div className="w-full flex items-center justify-between"> 
            <p className="truncate font-grotesk font-semibold text-ink">
              {listing.title}
            </p>
            <RatingBadge value={listing.averageRating} count={listing.reviewCount} />
          </div>
          <p className="truncate text-sm text-ink/70">
            {PROPERTY_TYPE_LABELS[listing.type]}
            {location ? ` · ${location}` : ""}
          </p>
          <p className="mt-1 font-medium text-red">
            {formatNaira(listing.price)}/year
          </p>
        </Link>

        <div className="mt-4 flex items-center justify-between gap-3">
          <select
            value={listing.availability}
            disabled={isPending}
            onChange={(e) =>
              mutate({
                listingId: listing.id,
                changes: { availability: e.target.value as Availability },
              })
            }
            aria-label="Availability"
            className="min-w-0 cursor-pointer rounded-xl border border-ink/20 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-red disabled:opacity-50"
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {AVAILABILITY_LABELS[option]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onDelete(listing)}
            aria-label={`Delete ${listing.title}`}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-medium text-red shadow-pop transition-all hover:scale-95 hover:shadow-none"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}