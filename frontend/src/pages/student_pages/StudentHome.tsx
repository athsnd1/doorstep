import {
  ArrowRight,
  Bookmark,
  Compass,
  House,
  LifeBuoy,
  Search,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";
import { useAuth } from "../../auth/useAuth";
import ListingCard from "../../components/ListingCard";
import { useBrowseListings, useSavedListings } from "../../hooks/useListings";

const browseFilters = {
  q: "",
  type: "" as const,
  minPrice: "",
  maxPrice: "",
  amenities: [],
  page: 1,
};

const quickLinks = [
  {
    icon: Search,
    title: "Explore places",
    description: "Browse accommodation around the University of Uyo.",
    to: "/dashboard/student/listings",
    action: "Browse listings",
  },
  {
    icon: Bookmark,
    title: "Your shortlist",
    description: "Pick up where you left off with places you saved.",
    to: "/dashboard/student/saved",
    action: "View saved places",
  },
  {
    icon: LifeBuoy,
    title: "Need a hand?",
    description: "Get in touch with the Doorstep support team.",
    to: "/dashboard/student/help",
    action: "Visit support",
  },
];

export default function StudentHome() {
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0] || "there";
  const {
    data: listingsData,
    isLoading: listingsLoading,
    isError: listingsError,
    refetch: refetchListings,
  } = useBrowseListings(browseFilters);
  const {
    data: savedListings,
    isLoading: savedLoading,
    isError: savedError,
    refetch: refetchSaved,
  } = useSavedListings();

  const listings = listingsData?.items.slice(0, 3) ?? [];

  return (
    <div className="min-h-screen bg-cream font-grotesk text-ink dark:bg-background dark:text-foreground">
      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <section
          aria-labelledby="student-welcome"
          className="relative overflow-hidden rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_#0b0b0b] dark:border-border dark:bg-card dark:shadow-[4px_4px_0_#faf7f0] sm:p-9"
        >
          <div aria-hidden="true" className="absolute -right-10 -top-12 size-48 rounded-full bg-blush/70 dark:bg-red/15 sm:size-64" />
          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-cream px-3 py-2 text-sm font-bold dark:border-border dark:bg-secondary">
              <Sparkles size={17} className="text-red" />
              Your student corner
            </span>
            <h1 id="student-welcome" className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Welcome back, {firstName}.
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink/70 dark:text-muted-foreground sm:text-lg">
              The right place can make a new chapter feel like yours. Explore
              student accommodation around Uyo and take the search one step at
              a time.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/dashboard/student/listings"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-red px-5 py-3 font-bold text-white shadow-pop cursor-pointer hover:shadow-none hover:scale-95 transition-all dark:border-border"
              >
                Find a place <ArrowRight size={18} />
              </Link>
              <Link
                to="/dashboard/student/saved"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-5 py-3 font-bold shadow-pop cursor-pointer hover:shadow-none hover:scale-95 transition-all dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]"
              >
                <Bookmark size={17} /> See saved places
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Your search at a glance" className="mt-6 grid gap-4 sm:grid-cols-2">
          <article className="flex items-center gap-4 rounded-2xl border-2 border-ink bg-blush p-5 dark:border-border dark:bg-secondary">
            <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-white dark:border-border dark:bg-card">
              <House size={22} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink/65 dark:text-muted-foreground">Places to explore</p>
              <p className="mt-0.5 text-2xl font-bold">
                {listingsLoading ? "…" : listingsError ? "—" : listingsData?.total ?? 0}
              </p>
            </div>
          </article>
          <article className="flex items-center gap-4 rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]">
            <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
              <Bookmark size={22} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink/65 dark:text-muted-foreground">Saved for later</p>
              <p className="mt-0.5 text-2xl font-bold">
                {savedLoading ? "…" : savedError ? "—" : savedListings?.length ?? 0}
              </p>
            </div>
          </article>
        </section>

        {(listingsError || savedError) && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-red/30 bg-white p-4 text-sm dark:bg-card">
            <p className="text-ink/75 dark:text-muted-foreground">
              {listingsError && savedError
                ? "Some dashboard information could not be loaded."
                : listingsError
                  ? "Could not load places to explore."
                  : "Could not load your saved places."}
            </p>
            {listingsError && (
              <button type="button" onClick={() => refetchListings()} className="font-bold text-red underline underline-offset-4">
                Try places again
              </button>
            )}
            {savedError && (
              <button type="button" onClick={() => refetchSaved()} className="font-bold text-red underline underline-offset-4">
                Try saved places again
              </button>
            )}
          </div>
        )}

        <section aria-labelledby="student-shortcuts" className="mt-9">
          <div className="mb-4">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-red">Make yourself at home</p>
            <h2 id="student-shortcuts" className="mt-1 text-2xl font-bold sm:text-3xl">A few useful places to start</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {quickLinks.map(({ icon: Icon, title, description, to, action }) => (
              <Link
                key={title}
                to={to}
                className="group flex min-h-48 flex-col rounded-2xl border-2 border-ink bg-white p-5 shadow-pop transition hover:-translate-y-1 dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]"
              >
                <span className="flex size-11 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 flex-1 text-sm leading-6 text-ink/70 dark:text-muted-foreground">{description}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-bold text-red">
                  {action} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="student-places" className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-red">A good place to begin</p>
              <h2 id="student-places" className="mt-1 text-2xl font-bold sm:text-3xl">Places to explore</h2>
              <p className="mt-1 text-sm text-ink/70 dark:text-muted-foreground">
                Explore available listings and see what feels right for you.
              </p>
            </div>
            <Link to="/dashboard/student/listings" className="inline-flex items-center gap-2 font-bold text-red hover:underline">
              All listings <ArrowRight size={17} />
            </Link>
          </div>

          {listingsLoading ? (
            <div aria-live="polite" className="mt-4 rounded-2xl border-2 border-dashed border-ink/25 p-8 text-center text-sm text-ink/65 dark:border-border dark:text-muted-foreground">
              Finding places to explore…
            </div>
          ) : listingsError ? (
            <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/25 p-8 text-center dark:border-border">
              <p className="text-sm text-ink/70 dark:text-muted-foreground">Your places will appear here when the listings are available.</p>
            </div>
          ) : listings.length === 0 ? (
            <div className="mt-4 flex flex-col items-center rounded-2xl border-2 border-dashed border-ink/25 bg-white/70 px-5 py-10 text-center dark:border-border dark:bg-card">
              <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
                <Compass size={23} />
              </span>
              <h3 className="mt-4 text-lg font-bold">Your search starts when you’re ready</h3>
              <p className="mt-1 max-w-md text-sm leading-6 text-ink/70 dark:text-muted-foreground">
                There are no available listings to show right now. Check back again soon.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  to={`/dashboard/student/listings/${listing.id}`}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
