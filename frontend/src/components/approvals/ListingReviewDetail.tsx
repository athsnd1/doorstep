import type { Amenity, PendingListing } from "../../types/listings";
import { AMENITY_LABELS, PROPERTY_TYPE_LABELS } from "../../config/listing";
import { formatDate, formatNaira } from "../../lib/format";
import PhotoGallery from "../listings/PhotoGallery";
import ListingReviewActions from "./ListingReviewActions";

type Props = {
  listing: PendingListing;
  onBack: () => void;
};

function Field({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  if (value === null || value === "") return null;
  return (
    <div>
      <p className="text-xs text-ink/50">{label}</p>
      <p className="text-sm text-ink">{value}</p>
    </div>
  );
}

export default function ListingReviewDetail({ listing, onBack }: Props) {
  const { owner } = listing;

  const ownerName =
    [owner.firstName, owner.lastName].filter(Boolean).join(" ") ||
    owner.email ||
    "Unnamed owner";

  return (
    <div className="rounded-2xl border border-ink/15 bg-white p-5">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-sm font-medium text-red lg:hidden"
      >
        ← Back to list
      </button>

      <PhotoGallery images={listing.images} />

      <div className="mt-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-grotesk text-xl font-bold text-ink">
            {listing.title}
          </h2>
          <p className="mt-1 font-medium text-red">
            {formatNaira(listing.price)}/year
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-blush px-3 py-1 text-xs font-medium text-red">
          {PROPERTY_TYPE_LABELS[listing.type]}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Area" value={listing.neighbourhood} />
        <Field label="City" value={listing.city} />
        <Field label="Address" value={listing.address} />
        <Field label="Contact phone" value={listing.contactPhone} />
        <Field label="Bedrooms" value={listing.bedrooms} />
        <Field label="Bathrooms" value={listing.bathrooms} />
        <Field label="Submitted" value={formatDate(listing.createdAt)} />
      </div>

      {listing.amenities.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs text-ink/50">Amenities</p>
          <div className="flex flex-wrap gap-2">
            {listing.amenities.map((amenity) => (
              <span
                key={amenity}
                className="rounded-full border border-ink/15 bg-cream px-3 py-1 text-xs text-ink"
              >
                {AMENITY_LABELS[amenity as Amenity] ?? amenity}
              </span>
            ))}
          </div>
        </div>
      )}

      {listing.description && (
        <div className="mt-4">
          <p className="text-xs text-ink/50">Description</p>
          <p className="mt-1 whitespace-pre-line text-sm text-ink">
            {listing.description}
          </p>
        </div>
      )}

      <div className="mt-5 rounded-xl bg-cream p-4">
        <p className="mb-2 text-xs text-ink/50">Listed by</p>
        <p className="text-sm font-medium capitalize text-ink">
          {ownerName}
          {owner.role ? ` · ${owner.role}` : ""}
        </p>
        {owner.email && <p className="text-sm text-ink/70">{owner.email}</p>}
        {owner.phone && <p className="text-sm text-ink/70">{owner.phone}</p>}
      </div>

      <div className="mt-6 border-t border-ink/10 pt-5">
        <ListingReviewActions listingId={listing.id} />
      </div>
    </div>
  );
}