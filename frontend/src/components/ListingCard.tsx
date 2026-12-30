import { Link } from "react-router";
import {
  BadgeCheck,
  Bath,
  BedDouble,
  Clock,
  GraduationCap,
  Heart,
  MapPin,
} from "lucide-react";
import type { BrowseListing } from "../types/listings";
import { AVAILABILITY_LABELS } from "../config/listing";
import { formatNaira, timeAgo } from "../lib/format";
import { useToggleSave } from "../hooks/useListings";
import RatingBadge from "./listings/RatingBadge";
import { getCampusLabel } from "../config/areas";

type Props = {
  listing: BrowseListing;
  to: string;
};

export default function ListingCard({ listing, to }: Props) {
  const { mutate } = useToggleSave();

  const location = [listing.neighbourhood, listing.city]
    .filter(Boolean)
    .join(", ");

  const campusLabel = getCampusLabel(listing.neighbourhood);

  const bedrooms = listing.bedrooms ?? 0;
  const bathrooms = listing.bathrooms ?? 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-ink/15 bg-white font-grotesk transition-all hover:-translate-y-0.5 hover:border-ink/30">
      <Link to={to} className="block cursor-pointer">
        <div className="relative">
          {listing.coverImageUrl ? (
            <img
              src={listing.coverImageUrl}
              alt=""
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <div className="aspect-[4/3] w-full bg-cream" />
          )}

          {listing.availability !== "available" && (
            <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-medium text-white">
              {AVAILABILITY_LABELS[listing.availability]}
            </span>
          )}

          {listing.verificationStatus === "approved" && (
            <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium bg-green-100 text-green-800 border border-green-500">
              <BadgeCheck size={14} />
              Verified
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="truncate text-base font-semibold text-ink">
            {listing.title}
          </h3>

          {location && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70">
              <MapPin size={14} className="shrink-0" />
              <span className="truncate">{location}</span>
            </p>
          )}

          {campusLabel && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blush px-2.5 py-1 text-xs font-medium text-red border border-red-500">
              <GraduationCap size={14} />
              Near {campusLabel}
            </span>
          )}

          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-lg font-bold text-red">
              {formatNaira(listing.price)}
              <span className="text-xs font-medium text-ink/70"> / year</span>
            </p>
            <RatingBadge
              value={listing.averageRating}
              count={listing.reviewCount}
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-3 text-xs text-ink/70">
            {bedrooms > 0 && (
              <span className="flex items-center gap-1.5">
                <BedDouble size={15} />
                {bedrooms} {bedrooms === 1 ? "Bed" : "Beds"}
              </span>
            )}
            {bathrooms > 0 && (
              <span className="flex items-center gap-1.5">
                <Bath size={15} />
                {bathrooms} {bathrooms === 1 ? "Bath" : "Baths"}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock size={15} />
              {timeAgo(listing.createdAt)}
            </span>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={() =>
          mutate({ listingId: listing.id, saved: !listing.isSaved })
        }
        aria-label={
          listing.isSaved ? "Remove from saved listings" : "Save listing"
        }
        aria-pressed={listing.isSaved}
        className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-white text-red transition-all hover:scale-95"
      >
        <Heart size={18} fill={listing.isSaved ? "currentColor" : "none"} />
      </button>
    </div>
  );
}