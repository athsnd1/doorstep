import { isAxiosError } from "axios";
import { useNavigate, useParams } from "react-router";
import { useUser } from "@clerk/react";
import {
  ArrowLeft,
  BadgeCheck,
  Bath,
  BedDouble,
  MapPin,
  MessageCircle,
  Phone, Heart
} from "lucide-react";
import { useListing, useToggleSave } from "../hooks/useListings";
import PhotoGallery from "../components/listings/PhotoGallery";
import ListingStatusBadge from "../components/listings/ListingStatusBadge";
import {
  AMENITY_LABELS,
  AVAILABILITY_LABELS,
  PROPERTY_TYPE_LABELS,
} from "../config/listing";
import { formatNaira } from "../lib/format";
import type { Amenity } from "../types/listings";

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

const secondaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-white px-4 py-2 font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none";

const sectionClass = "rounded-2xl border border-ink/15 bg-white p-4";

export default function ViewPropertyPage() {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const {
    data: listing,
    isLoading,
    isError,
    error,
    refetch,
  } = useListing(listingId);

  const { mutate: toggleSave } = useToggleSave();

  const role = user?.publicMetadata?.role;
  const goBack = () => navigate(`/dashboard/${role}/listings`);

  if (isLoading) {
    return <p className="p-6 text-ink/70">Loading listing...</p>;
  }

  if (isError || !listing) {
    const notFound = isAxiosError(error) && error.response?.status === 404;

    return (
      <div className="mx-auto max-w-xl p-6">
        <div className="rounded-2xl border border-ink/15 bg-white p-8 text-center">
          <h1 className="font-grotesk text-xl font-bold text-ink">
            {notFound ? "Listing not found" : "Could not load this listing"}
          </h1>
          <p className="mt-2 text-sm text-ink/70">
            {notFound
              ? "It may have been removed, or it is not available to you."
              : "Check your connection and try again."}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            {!notFound && (
              <button
                type="button"
                onClick={() => refetch()}
                className={primaryButton}
              >
                Try again
              </button>
            )}
            <button type="button" onClick={goBack} className={secondaryButton}>
              Back to listings
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { owner } = listing;
  const location = [listing.neighbourhood, listing.city]
    .filter(Boolean)
    .join(", ");
  const ownerName =
    [owner.firstName, owner.lastName].filter(Boolean).join(" ") ||
    "Doorstep user";
  const hasRooms = listing.bedrooms !== null || listing.bathrooms !== null;
  // wa.me wants the number with digits only, no + sign
  const whatsappUrl = `https://wa.me/${listing.contactPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hi, I am interested in "${listing.title}" on Doorstep.`
  )}`;

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <button
        type="button"
        onClick={goBack}
        className="mb-4 flex cursor-pointer items-center gap-1.5 text-sm font-medium text-red"
      >
        <ArrowLeft size={16} />
        Back to listings
      </button>

      {listing.isOwner && listing.verificationStatus === "pending" && (
        <div className="mb-5 rounded-2xl border border-ink/15 bg-blush p-4 text-sm text-ink">
          <p className="font-semibold">This listing is under review</p>
          <p className="mt-1 text-ink/70">
            Students can already see it, but it will not have the Verified badge
            until an admin approves it.
          </p>
        </div>
      )}

      {listing.isOwner && listing.verificationStatus === "rejected" && (
        <div className="mb-5 rounded-2xl border border-ink/15 bg-blush p-4 text-sm text-ink">
          <p className="font-semibold">This listing was rejected</p>
          {listing.rejectionReason && (
            <p className="mt-1">{listing.rejectionReason}</p>
          )}
          <p className="mt-2 text-ink/70">
            Students cannot see it while it is rejected.
          </p>
        </div>
      )}

      <div className="lg:grid lg:grid-cols-[1.2fr_1fr] lg:items-start lg:gap-8">
        <PhotoGallery images={listing.images} />

        <div className="mt-5 space-y-4 lg:mt-0">
          <div className="flex flex-wrap items-center gap-2">
            {listing.isOwner ? (
              <ListingStatusBadge status={listing.verificationStatus} />
            ) : (
              listing.verificationStatus === "approved" && (
                <span className="flex items-center gap-1.5 rounded-full bg-red px-3 py-1 text-xs font-medium text-white">
                  <BadgeCheck size={14} />
                  Verified
                </span>
              )
            )}
            <span className="rounded-full bg-blush px-3 py-1 text-xs font-medium text-red">
              {PROPERTY_TYPE_LABELS[listing.type]}
            </span>
            <span className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium text-ink">
              {AVAILABILITY_LABELS[listing.availability]}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-grotesk text-2xl font-bold text-ink">
                {listing.title}
              </h1>
              <p className="mt-1 text-xl font-bold text-red">
                {formatNaira(listing.price)}
                <span className="text-sm font-medium">/year</span>
              </p>
            </div>

            {role === "student" && (
              <button
                type="button"
                onClick={() =>
                  toggleSave({ listingId: listing.id, saved: !listing.isSaved })
                }
                aria-label={
                  listing.isSaved ? "Remove from saved listings" : "Save listing"
                }
                aria-pressed={listing.isSaved}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-white text-red transition-all hover:scale-95"
              >
                <Heart
                  size={20}
                  fill={listing.isSaved ? "currentColor" : "none"}
                />
              </button>
            )}
          </div>

          <div className={sectionClass}>
            <p className="flex items-start gap-2 text-sm text-ink">
              <MapPin size={16} className="mt-0.5 shrink-0 text-red" />
              <span>
                {location}
                <span className="block text-ink/70">{listing.address}</span>
              </span>
            </p>

            {hasRooms && (
              <div className="mt-3 flex gap-5 text-sm text-ink">
                {listing.bedrooms !== null && (
                  <span className="flex items-center gap-1.5">
                    <BedDouble size={16} className="text-red" />
                    {listing.bedrooms}{" "}
                    {listing.bedrooms === 1 ? "bedroom" : "bedrooms"}
                  </span>
                )}
                {listing.bathrooms !== null && (
                  <span className="flex items-center gap-1.5">
                    <Bath size={16} className="text-red" />
                    {listing.bathrooms}{" "}
                    {listing.bathrooms === 1 ? "bathroom" : "bathrooms"}
                  </span>
                )}
              </div>
            )}
          </div>

          {listing.amenities.length > 0 && (
            <div className={sectionClass}>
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

          <div className={sectionClass}>
            <p className="mb-3 text-xs text-ink/50">Contact the owner</p>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${listing.contactPhone}`}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ink bg-red px-4 py-3 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none"
              >
                <Phone size={18} />
                Call
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-ink bg-white px-4 py-3 font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
            </div>
            <p className="mt-3 text-sm text-ink">{listing.contactPhone}</p>
            <p className="mt-1 text-xs text-ink/50">
              Listed by {ownerName}
              {owner.role ? ` (${owner.role})` : ""}
            </p>
          </div>
        </div>
      </div>

      {listing.description && (
        <div className={`mt-6 ${sectionClass}`}>
          <h2 className="font-grotesk font-semibold text-ink">Description</h2>
          <p className="mt-2 whitespace-pre-line text-sm text-ink/80">
            {listing.description}
          </p>
        </div>
      )}
    </div>
  );
}