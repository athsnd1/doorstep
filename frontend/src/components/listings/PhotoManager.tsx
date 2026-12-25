import { useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  useAddListingImages,
  useRemoveListingImage,
  useSetCoverImage,
} from "../../hooks/useListings";
import {
  LISTING_PHOTO_MAX_SIZE,
  LISTING_PHOTO_TYPES,
  MAX_LISTING_PHOTOS,
} from "../../config/listing";
import ConfirmDialog from "../ConfirmDialog";
import type { ApprovalStatus } from "../../types/listings";

type Props = {
  listingId: string;
  status: ApprovalStatus;
  images: {
    id: string;
    imageUrl: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
};

export default function PhotoManager({ listingId, status, images }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [toRemove, setToRemove] = useState<string | null>(null);

  const { mutate: add, isPending: isAdding } = useAddListingImages();
  const { mutate: remove, isPending: isRemoving } = useRemoveListingImage();
  const { mutate: setCover, isPending: isSettingCover } = useSetCoverImage();

  const busy = isAdding || isRemoving || isSettingCover;
  const full = images.length >= MAX_LISTING_PHOTOS;

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // lets the same file be picked again later

    const slots = MAX_LISTING_PHOTOS - images.length;
    const valid: File[] = [];
    let message = "";

    for (const file of picked) {
      if (valid.length >= slots) {
        message = `A listing can have up to ${MAX_LISTING_PHOTOS} photos`;
        break;
      }
      if (!LISTING_PHOTO_TYPES.includes(file.type)) {
        message = "Only JPG, PNG and WebP images are allowed";
        continue;
      }
      if (file.size > LISTING_PHOTO_MAX_SIZE) {
        message = "Each photo must be 5 MB or smaller";
        continue;
      }
      valid.push(file);
    }

    setError(message);
    if (valid.length === 0) return;

    add(
      { listingId, files: valid },
      {
        onSuccess: () => {
          if (status !== "pending") {
            toast("Your listing is back in review until an admin approves the new photos.");
          }
        },
      }
    );
  };

  return (
    <div className="mt-4 rounded-2xl border border-ink/15 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-grotesk font-semibold text-ink">Photos</h2>
        <span className="text-xs text-ink/50">
          {images.length} of {MAX_LISTING_PHOTOS}
        </span>
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image) => (
          <li
            key={image.id}
            className="overflow-hidden rounded-xl border border-ink/15 bg-cream"
          >
            <div className="relative">
              <img
                src={image.imageUrl}
                alt=""
                className="aspect-[4/3] w-full object-cover"
              />
              {image.isPrimary && (
                <span className="absolute left-2 top-2 rounded-full bg-red px-2 py-0.5 text-xs font-medium text-white">
                  Cover
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 p-2 text-xs">
              {image.isPrimary ? (
                <span className="text-ink/50">Cover photo</span>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setCover({ listingId, imageId: image.id })}
                  className="cursor-pointer font-medium text-ink transition-all hover:scale-95 disabled:opacity-50"
                >
                  Set as cover
                </button>
              )}

              {images.length > 1 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setToRemove(image.id)}
                  className="cursor-pointer font-medium text-red transition-all hover:scale-95 disabled:opacity-50"
                >
                  Remove
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleFiles}
        className="hidden"
      />

      <div className="mt-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy || full}
          className="cursor-pointer rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50"
        >
          {isAdding ? "Uploading..." : "Add photos"}
        </button>

        <p className="mt-2 text-xs text-ink/50">
          JPG, PNG or WebP, up to 5 MB each.
          {status !== "pending" &&
            " Adding photos sends this listing back for review. Removing a photo or changing the cover does not."}
        </p>

        {error && <p className="mt-2 text-sm text-red">{error}</p>}
      </div>

      {toRemove && (
        <ConfirmDialog
          title="Remove this photo?"
          message="The photo will be permanently deleted from this listing."
          confirmLabel="Remove"
          isPending={isRemoving}
          onCancel={() => setToRemove(null)}
          onConfirm={() =>
            remove(
              { listingId, imageId: toRemove },
              { onSettled: () => setToRemove(null) }
            )
          }
        />
      )}
    </div>
  );
}