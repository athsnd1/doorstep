import { AMENITY_LABELS } from "../../config/listing";
import type { Amenity } from "../../types/listings";

const inputClass =
  "w-full rounded-xl border border-ink/20 bg-white h-[40px] py-4 px-4 text-sm text-ink outline-none focus:border-red";

type Props = {
  minPrice: string;
  maxPrice: string;
  amenities: Amenity[];
  onMinPrice: (value: string) => void;
  onMaxPrice: (value: string) => void;
  onToggleAmenity: (amenity: Amenity) => void;
  onReset: () => void;
};

export default function FilterPanel({
  minPrice,
  maxPrice,
  amenities,
  onMinPrice,
  onMaxPrice,
  onToggleAmenity,
  onReset,
}: Props) {
  return (
    <div className="rounded-2xl border border-ink/15 bg-white p-4 font-grotesk">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Filter results</h2>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer text-sm font-medium text-red"
        >
          Reset
        </button>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-ink">Price (₦/year)</p>
        <div className="flex items-center gap-2">
          <input
            inputMode="numeric"
            value={minPrice}
            onChange={(e) => onMinPrice(e.target.value.replace(/\D/g, ""))}
            placeholder="Min"
            className={inputClass}
          />
          <span className="text-ink/50">-</span>
          <input
            inputMode="numeric"
            value={maxPrice}
            onChange={(e) => onMaxPrice(e.target.value.replace(/\D/g, ""))}
            placeholder="Max"
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-ink">Amenities</p>
        <div className="space-y-2">
          {(Object.keys(AMENITY_LABELS) as Amenity[]).map((amenity) => (
            <label
              key={amenity}
              className="flex cursor-pointer items-center gap-2 text-sm text-ink"
            >
              <input
                type="checkbox"
                checked={amenities.includes(amenity)}
                onChange={() => onToggleAmenity(amenity)}
                className="h-4 w-4 accent-red"
              />
              {AMENITY_LABELS[amenity]}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}