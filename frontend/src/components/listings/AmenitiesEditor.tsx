import { useState } from "react";
import { Pencil } from "lucide-react";
import { AMENITY_LABELS } from "../../config/listing";
import type { Amenity } from "../../types/listings";

type Props = {
  amenities: string[];
  canEdit: boolean;
  isSaving: boolean;
  onSave: (amenities: Amenity[], done: () => void) => void;
};

export default function AmenitiesEditor({
  amenities,
  canEdit,
  isSaving,
  onSave,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Amenity[]>([]);

  const known = amenities.filter((a): a is Amenity => a in AMENITY_LABELS);

  const startEditing = () => {
    setDraft(known);
    setEditing(true);
  };

  const toggle = (amenity: Amenity) =>
    setDraft((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );

  if (!editing) {
    return (
      <div>
        <p className="mb-2 text-xs text-ink/50">Amenities</p>
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap gap-2">
            {known.length === 0 ? (
              <p className="text-sm text-ink/70">None added yet</p>
            ) : (
              known.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full border border-ink/15 bg-cream px-3 py-1 text-xs text-ink"
                >
                  {AMENITY_LABELS[amenity]}
                </span>
              ))
            )}
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={startEditing}
              aria-label="Edit amenities"
              className="shrink-0 cursor-pointer rounded-full border border-ink/15 bg-white p-1.5 text-ink transition-all hover:scale-95"
            >
              <Pencil size={14} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(draft, () => setEditing(false));
      }}
      className="space-y-3"
    >
      <p className="text-xs text-ink/50">Amenities</p>
      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(AMENITY_LABELS) as Amenity[]).map((amenity) => (
          <label
            key={amenity}
            className="flex cursor-pointer items-center gap-2 text-sm text-ink"
          >
            <input
              type="checkbox"
              checked={draft.includes(amenity)}
              onChange={() => toggle(amenity)}
              className="h-4 w-4 accent-red"
            />
            {AMENITY_LABELS[amenity]}
          </label>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="cursor-pointer rounded-xl border-2 border-ink bg-red px-3 py-1.5 text-sm font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          disabled={isSaving}
          className="cursor-pointer rounded-xl border-2 border-ink bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}