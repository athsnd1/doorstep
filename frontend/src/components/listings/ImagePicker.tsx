import { useEffect, useRef, useState } from "react";
import type { ImageDraft } from "../../types/listings";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 8;

type Props = {
  images: ImageDraft[];
  onChange: (images: ImageDraft[]) => void;
};

export default function ImagePicker({ images, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  // Free the preview URLs when the picker goes away
  const latest = useRef(images);

  useEffect(() => {
    latest.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      latest.current.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    };
  }, []);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // lets the same file be picked again later

    let message = "";
    const next = [...images];

    for (const file of picked) {
      if (next.length >= MAX_FILES) {
        message = `You can add up to ${MAX_FILES} photos`;
        break;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        message = "Only JPG, PNG and WebP images are allowed";
        continue;
      }
      if (file.size > MAX_SIZE) {
        message = "Each photo must be 5 MB or smaller";
        continue;
      }
      next.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setError(message);
    onChange(next);
  };

  const remove = (id: string) => {
    const image = images.find((i) => i.id === id);
    if (image) URL.revokeObjectURL(image.previewUrl);
    onChange(images.filter((i) => i.id !== id));
  };

  const setCover = (id: string) => {
    const image = images.find((i) => i.id === id);
    if (!image) return;
    onChange([image, ...images.filter((i) => i.id !== id)]);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp"
        onChange={handleFiles}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={images.length >= MAX_FILES}
        className="rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm font-medium text-ink shadow-pop disabled:opacity-50 cursor-pointer hover:scale-95 hover:shadow-none transition-all"
      >
        Add photos
      </button>
      <p className="mt-2 text-xs text-ink/50">
        JPG, PNG or WebP, up to 5 MB each, maximum {MAX_FILES} photos. The first
        photo is the cover.
      </p>

      {error && <p className="mt-2 text-sm text-red">{error}</p>}

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <li
              key={image.id}
              className="overflow-hidden rounded-xl border border-ink/15 bg-cream"
            >
              <div className="relative">
                <img
                  src={image.previewUrl}
                  alt={`Listing photo ${index + 1}`}
                  className="aspect-[4/3] w-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-red px-2 py-0.5 text-xs font-medium text-white">
                    Cover
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 p-2 text-xs">
                {index === 0 ? (
                  <span className="text-ink/50">Cover photo</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCover(image.id)}
                    className="font-medium text-ink"
                  >
                    Set as cover
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(image.id)}
                  className="font-medium text-red"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}