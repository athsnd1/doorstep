import { useState } from "react";
import { Link } from "react-router";
import { useAdminListings } from "@/hooks/useAdminListings";
import { formatNaira } from "@/lib/format";
import LoadingPage from "../LoadingPage";

const filters = ["all", "pending", "approved", "rejected"] as const;

export default function AllListingsPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [search, setSearch] = useState("");
  const { data: listings = [], isLoading, isError } = useAdminListings();

  if (isLoading) return <LoadingPage />;
  if (isError) return <p className="p-6 text-ink">Could not load listings.</p>;

  const term = search.trim().toLowerCase();
  const visible = listings.filter(
    (l) =>
      (filter === "all" || l.verificationStatus === filter) &&
      [l.title, l.neighbourhood, l.city, l.ownerFirstName, l.ownerLastName]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );

  return (
    <div className="mx-auto max-w-6xl p-4 font-grotesk text-ink md:p-6">
      <h1 className="text-2xl font-bold">All listings</h1>
      <p className="mt-1 text-sm text-ink/70">
        {visible.length} of {listings.length}
      </p>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by title, area or owner"
        aria-label="Search listings"
        className="mt-5 w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-red"
      />

      <div className="mt-4 flex flex-wrap gap-3">
        {filters.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`cursor-pointer rounded-xl border-2 border-ink px-4 py-2 text-sm font-bold capitalize shadow-pop transition-all hover:scale-95 hover:shadow-none ${
              filter === value ? "bg-red text-white" : "bg-white"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-blush p-8 text-center">No listings found.</p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((l) => (
            <Link
              key={l.id}
              to={`/dashboard/admin/listings/${l.id}`}
              className="cursor-pointer overflow-hidden rounded-3xl border border-ink/15 bg-white transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              {l.coverImageUrl ? (
                <img src={l.coverImageUrl} alt="" className="h-40 w-full object-cover" />
              ) : (
                <div className="h-40 bg-blush" />
              )}
              <div className="p-4">
                <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                  l.verificationStatus === "approved"
                    ? "bg-green-100 text-green-800"
                    : "bg-blush text-red"
                }`}>
                  {l.verificationStatus}
                </span>
                <h2 className="mt-3 truncate font-bold">{l.title}</h2>
                <p className="truncate text-sm text-ink/60">
                  {[l.neighbourhood, l.city].filter(Boolean).join(", ")}
                </p>
                <p className="mt-2 font-bold text-red">{formatNaira(l.price)}/year</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}