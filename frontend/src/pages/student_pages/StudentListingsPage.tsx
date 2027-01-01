import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useBrowseListings } from "../../hooks/useListings";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import ListingCard from "../../components/ListingCard";
import FilterPanel from "../../components/listings/FilterPanel";
import Pagination from "../../components/Pagination";
import { BROWSE_PAGE_SIZE, PROPERTY_TYPE_LABELS } from "../../config/listing";
import type { Amenity, PropertyType } from "../../types/listings";
import type { Campus } from "../../config/areas";
import LoadingPage from "../LoadingPage";

const TYPE_CHIPS: { value: PropertyType | ""; label: string }[] = [
  { value: "", label: "All" },
  ...(Object.entries(PROPERTY_TYPE_LABELS) as [PropertyType, string][]).map(
    ([value, label]) => ({ value, label })
  ),
];

const primaryButton =
  "cursor-pointer rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none";

export default function StudentListingsPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<PropertyType | "">("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebouncedValue(search);
  const debouncedMin = useDebouncedValue(minPrice);
  const debouncedMax = useDebouncedValue(maxPrice);

  const [campus, setCampus] = useState<Campus | "">("");
  
  const changeCampus = (value: Campus | "") => {
    setCampus(value);
    setPage(1);
  };

  const { data, isLoading, isError, isFetching, refetch } = useBrowseListings({
    q: debouncedSearch,
    type,
    minPrice: debouncedMin,
    maxPrice: debouncedMax,
    amenities,
    page,
    campus
  });

  // Any filter change starts again from the first page
  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };
  const changeType = (value: PropertyType | "") => {
    setType(value);
    setPage(1);
  };
  const changeMin = (value: string) => {
    setMinPrice(value);
    setPage(1);
  };
  const changeMax = (value: string) => {
    setMaxPrice(value);
    setPage(1);
  };
  const toggleAmenity = (amenity: Amenity) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
    setPage(1);
  };
  const clearFilters = () => {
    setSearch("");
    setType("");
    setMinPrice("");
    setMaxPrice("");
    setAmenities([]);
    setPage(1);
    setCampus("");
  };

  const hasFilters = Boolean(
    search || type || minPrice || maxPrice || campus || amenities.length
  );

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pageSize = data?.pageSize ?? BROWSE_PAGE_SIZE;
  const totalPages = Math.ceil(total / pageSize);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="mx-auto max-w-7xl p-4 font-grotesk md:p-6">
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/50"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => changeSearch(e.target.value)}
          placeholder="Search by name or area, e.g. hostel, Ikpa Road"
          className="w-full rounded-xl border border-ink/20 bg-white py-3 pl-10 pr-3 text-sm text-ink outline-none focus:border-red"
        />
      </div>

      <header className="mt-6">
        <h1 className="text-2xl font-bold text-ink md:text-3xl">Listings</h1>
        <p className="mt-1 text-sm text-ink/70">
          Find your perfect home at the University of Uyo
        </p>
      </header>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {TYPE_CHIPS.map(({ value, label }) => (
          <button
            key={label}
            type="button"
            onClick={() => changeType(value)}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-all hover:scale-95 ${
              type === value
                ? "border-red bg-red text-white"
                : "border-ink/15 bg-white text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5 lg:grid lg:grid-cols-[260px_1fr] lg:items-start lg:gap-6">
        <div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="mb-3 flex cursor-pointer items-center gap-2 rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none lg:hidden"
          >
            <SlidersHorizontal size={16} />
            {showFilters ? "Hide filters" : "Filters"}
          </button>

          <div className={showFilters ? "mb-4 block" : "hidden lg:block"}>
            <FilterPanel
              minPrice={minPrice}
              maxPrice={maxPrice}
              amenities={amenities}
              onMinPrice={changeMin}
              onMaxPrice={changeMax}
              onToggleAmenity={toggleAmenity}
              onReset={clearFilters}
              campus={campus}
              onCampus={changeCampus}
            />
          </div>
        </div>

        <div>
          {isLoading ? (
            <LoadingPage showHeader={false} />
          ) : isError ? (
            <div>
              <p className="text-ink">Could not load listings.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className={`mt-3 ${primaryButton}`}
              >
                Try again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl bg-blush p-8 text-center text-ink">
              <p>
                {hasFilters
                  ? "No listings match your search."
                  : "There are no listings yet. Check back soon."}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={`mt-4 ${primaryButton}`}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div
                className={`grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] transition-opacity ${
                  isFetching ? "opacity-60" : ""
                }`}
              >
                {items.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    to={`/dashboard/student/listings/${listing.id}`}
                  />
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ink/70">
                  Showing {from}-{to} of {total} listings
                </p>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}