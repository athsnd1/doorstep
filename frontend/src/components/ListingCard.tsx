import { Link } from "react-router";
import { BadgeCheck } from "lucide-react";
import type { BrowseListing } from "../types/listings";
import { PROPERTY_TYPE_LABELS } from "../config/listing";
import { formatNaira } from "../lib/format";

type Props = {
  listing: BrowseListing;
  to: string;
};

export default function ListingCard({ listing, to }: Props) {
  const location = [listing.neighbourhood, listing.city]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      to={to}
      className="block cursor-pointer overflow-hidden rounded-2xl border border-ink/15 bg-white font-grotesk transition-all hover:-translate-y-0.5 hover:border-ink/30"
    >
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

        {listing.verificationStatus === "approved" && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-red px-2.5 py-1 text-xs font-medium text-white">
            <BadgeCheck size={14} />
            Verified
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate text-base font-semibold text-ink">
          {listing.title}
        </h3>
        <p className="truncate text-sm text-ink/70">
          {PROPERTY_TYPE_LABELS[listing.type]}
          {location ? ` · ${location}` : ""}
        </p>
        <p className="mt-2 text-lg font-bold text-red">
          {formatNaira(listing.price)}
          <span className="text-xs font-medium text-ink/70"> /year</span>
        </p>
      </div>
    </Link>
  );
}