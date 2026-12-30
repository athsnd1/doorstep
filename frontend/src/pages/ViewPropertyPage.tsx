import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router";
import { useUser } from "@clerk/react";
import {
  ArrowLeft,
  BadgeCheck,
  GraduationCap,
  Heart,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  useListing,
  useToggleSave,
  useUpdateListing,
} from "../hooks/useListings";
import PhotoGallery from "../components/listings/PhotoGallery";
import ListingStatusBadge from "../components/listings/ListingStatusBadge";
import RatingBadge from "../components/listings/RatingBadge";
import EditableField from "../components/listings/EditableField";
import AmenitiesEditor from "../components/listings/AmenitiesEditor";
import ReviewsSection from "../components/reviews/ReviewsSection";
import { AVAILABILITY_LABELS, PROPERTY_TYPE_LABELS } from "../config/listing";
import { formatNaira } from "../lib/format";
import type { ListingChanges, PropertyType } from "../types/listings";
import LoadingPage from "./LoadingPage";
import PhotoManager from "../components/listings/PhotoManager";
import AdminListingActions from "../components/listings/AdminListingActions";
import { AREA_OPTIONS, getCampusLabel } from "../config/areas";

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

const secondaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-white px-4 py-2 font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none";

const sectionClass = "rounded-2xl border border-ink/15 bg-white p-4";

const TYPE_OPTIONS = Object.entries(PROPERTY_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);

const text = (value: string) => <p className="text-sm text-ink">{value}</p>;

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
  const { mutate: update, isPending: isSaving } = useUpdateListing();

  const role = user?.publicMetadata?.role;
  const goBack = () => navigate(`/dashboard/${role}/listings`);

  if (isLoading) {
    return <LoadingPage />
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

        {role === "admin" && (
          <AdminListingActions
            listingId={listing.id}
            status={listing.verificationStatus}
            rejectionReason={listing.rejectionReason}
          />
        )}
      </div>
    );
  }

  const { owner } = listing;
  const canEdit = listing.isOwner;
  const ownerName =
    [owner.firstName, owner.lastName].filter(Boolean).join(" ") ||
    "Doorstep user";

  // wa.me wants the number with digits only, no + sign
  const whatsappUrl = `https://wa.me/${listing.contactPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hi, I am interested in "${listing.title}" on Doorstep.`
  )}`;

  const save = (changes: ListingChanges, done: () => void) =>
    update(
      { listingId: listing.id, changes },
      {
        onSuccess: (data) => {
          if (
            listing.verificationStatus !== "pending" &&
            data.verificationStatus === "pending"
          ) {
            toast("Your listing is back in review until an admin approves it.");
          }
          done();
        },
      }
    );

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

      {role === "admin" && (
        <AdminListingActions
          listingId={listing.id}
          status={listing.verificationStatus}
          rejectionReason={listing.rejectionReason}
        />
      )}

      {canEdit && listing.verificationStatus === "pending" && (
        <div className="mb-5 rounded-2xl border border-ink/15 bg-blush p-4 text-sm text-ink">
          <p className="font-semibold">This listing is under review</p>
          <p className="mt-1 text-ink/70">
            {listing.rejectionReason
              ? "Students cannot see it until an admin approves your changes."
              : "Students can already see it, but it will not have the Verified badge until an admin approves it."}
          </p>
        </div>
      )}

      {canEdit && listing.verificationStatus === "approved" && (
        <div className="mb-5 rounded-2xl border border-ink/15 bg-blush p-4 text-sm text-ink">
          <p className="font-semibold">Editing sends this listing back for review</p>
          <p className="mt-1 text-ink/70">
            If you change any detail below, the Verified badge goes away until
            an admin approves the change. Changing availability does not.
          </p>
        </div>
      )}

      {canEdit && listing.verificationStatus === "rejected" && (
        <div className="mb-5 rounded-2xl border border-ink/15 bg-blush p-4 text-sm text-ink">
          <p className="font-semibold">This listing was rejected</p>
          {listing.rejectionReason && (
            <p className="mt-1">{listing.rejectionReason}</p>
          )}
          <p className="mt-2 text-ink/70">
            Students cannot see it while it is rejected. Fix the details below:
            saving a change sends it back for review.
          </p>
        </div>
      )}

      <div className="lg:grid lg:grid-cols-[1.2fr_1fr] lg:items-start lg:gap-8">
        <div>
          <PhotoGallery images={listing.images} />
          {canEdit && (
            <PhotoManager
              listingId={listing.id}
              status={listing.verificationStatus}
              images={listing.images}
            />
          )}
        </div>

        <div className="mt-5 space-y-4 lg:mt-0">
          <div className="flex flex-wrap items-center gap-2">
            {canEdit ? (
              <ListingStatusBadge status={listing.verificationStatus} />
            ) : (
              listing.verificationStatus === "approved" && (
                <span className="flex items-center gap-1.5 rounded-full bg-green-100 text-green-800 px-3 py-1 text-xs font-medium border border-green-500">
                  <BadgeCheck size={14} />
                  Verified
                </span>
              )
            )}
            <span className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium text-ink">
              {AVAILABILITY_LABELS[listing.availability]}
            </span>
            {getCampusLabel(listing.neighbourhood) && (
              <span className="flex items-center gap-1 rounded-full bg-blush px-3 py-1 text-xs font-medium text-red border border-red-500">
                <GraduationCap size={14} />
                Near {getCampusLabel(listing.neighbourhood)}
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-2">
              <EditableField
                canEdit={canEdit}
                isSaving={isSaving}
                value={listing.title}
                maxLength={100}
                display={
                  <h1 className="font-grotesk text-2xl font-bold text-ink">
                    {listing.title}
                  </h1>
                }
                onSave={(v, done) => save({ title: v }, done)}
              />

              <EditableField
                canEdit={canEdit}
                isSaving={isSaving}
                value={String(Number(listing.price))}
                inputMode="numeric"
                display={
                  <p className="text-xl font-bold text-red">
                    {formatNaira(listing.price)}
                    <span className="text-sm font-medium">/year</span>
                  </p>
                }
                onSave={(v, done) =>
                  save({ price: v.replace(/[,\s]/g, "") }, done)
                }
              />

              <RatingBadge
                value={listing.averageRating}
                count={listing.reviewCount}
              />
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

          <div className={`${sectionClass} space-y-4`}>
            <EditableField
              label="Property type"
              kind="select"
              options={TYPE_OPTIONS}
              canEdit={canEdit}
              isSaving={isSaving}
              value={listing.type}
              display={text(PROPERTY_TYPE_LABELS[listing.type])}
              onSave={(v, done) => save({ type: v as PropertyType }, done)}
            />

            {(listing.neighbourhood || canEdit) && (
              <EditableField
                label="Area"
                kind="select"
                options={[{ value: "", label: "Choose an area" }, ...AREA_OPTIONS]}
                canEdit={canEdit}
                isSaving={isSaving}
                value={
                  AREA_OPTIONS.some((o) => o.value === listing.neighbourhood)
                    ? listing.neighbourhood!
                    : ""
                }
                display={text(listing.neighbourhood || "Not set")}
                onSave={(v, done) => save({ neighbourhood: v }, done)}
              />
            )}

            <EditableField
              label="Address"
              canEdit={canEdit}
              isSaving={isSaving}
              value={listing.address}
              maxLength={200}
              display={text(listing.address)}
              onSave={(v, done) => save({ address: v }, done)}
            />

            {(listing.bedrooms !== null || canEdit) && (
              <EditableField
                label="Bedrooms"
                kind="number"
                canEdit={canEdit}
                isSaving={isSaving}
                value={listing.bedrooms === null ? "" : String(listing.bedrooms)}
                display={text(
                  listing.bedrooms === null ? "Not set" : String(listing.bedrooms)
                )}
                onSave={(v, done) =>
                  save({ bedrooms: v.trim() === "" ? null : Number(v) }, done)
                }
              />
            )}

            {(listing.bathrooms !== null || canEdit) && (
              <EditableField
                label="Bathrooms"
                kind="number"
                canEdit={canEdit}
                isSaving={isSaving}
                value={
                  listing.bathrooms === null ? "" : String(listing.bathrooms)
                }
                display={text(
                  listing.bathrooms === null
                    ? "Not set"
                    : String(listing.bathrooms)
                )}
                onSave={(v, done) =>
                  save({ bathrooms: v.trim() === "" ? null : Number(v) }, done)
                }
              />
            )}
          </div>

          {(listing.amenities.length > 0 || canEdit) && (
            <div className={sectionClass}>
              <AmenitiesEditor
                amenities={listing.amenities}
                canEdit={canEdit}
                isSaving={isSaving}
                onSave={(amenities, done) => save({ amenities }, done)}
              />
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

            <div className="mt-3">
              <EditableField
                label="Phone number"
                inputMode="tel"
                canEdit={canEdit}
                isSaving={isSaving}
                value={listing.contactPhone}
                display={text(listing.contactPhone)}
                onSave={(v, done) => save({ contactPhone: v }, done)}
              />
            </div>

            <p className="mt-3 text-xs text-ink/50">
              Listed by {ownerName}
              {owner.role ? ` (${owner.role})` : ""}
            </p>
          </div>
        </div>
      </div>

      {(listing.description || canEdit) && (
        <div className={`mt-6 ${sectionClass}`}>
          <h2 className="font-grotesk font-semibold text-ink">Description</h2>
          <div className="mt-2">
            <EditableField
              kind="textarea"
              canEdit={canEdit}
              isSaving={isSaving}
              value={listing.description ?? ""}
              maxLength={2000}
              display={
                <p className="whitespace-pre-line text-sm text-ink/80">
                  {listing.description || "No description yet."}
                </p>
              }
              onSave={(v, done) => save({ description: v }, done)}
            />
          </div>
        </div>
      )}

      <ReviewsSection listingId={listing.id} isStudent={role === "student"} />
    </div>
  );
}