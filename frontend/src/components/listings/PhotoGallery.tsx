import { useState } from "react";

type Props = {
  images: { id: string; imageUrl: string }[];
};

export default function PhotoGallery({ images }: Props) {
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-cream text-sm text-ink/50">
        No photos
      </div>
    );
  }

  const current = images[index] ?? images[0];

  return (
    <div>
      <img
        src={current.imageUrl}
        alt="Listing"
        className="aspect-[4/3] w-full rounded-xl border border-ink/15 object-cover"
      />
      {images.length > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto">
          {images.map((image, i) => (
            <li key={image.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                className={`block overflow-hidden rounded-lg border-2 ${
                  i === index ? "border-red" : "border-transparent"
                }`}
              >
                <img
                  src={image.imageUrl}
                  alt=""
                  className="h-14 w-20 object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}