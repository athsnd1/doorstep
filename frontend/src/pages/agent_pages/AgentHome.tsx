import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardList,
  Clock3,
  HousePlus,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Link } from "react-router";
import { useAuth } from "../../auth/useAuth";
import { useMyListings } from "../../hooks/useListings";
import { useMyVerification } from "../../hooks/useVerification";
import { formatNaira } from "../../lib/format";

const statCards = [
  { key: "all", label: "All listings", icon: Building2 },
  { key: "live", label: "Approved & available", icon: BadgeCheck },
  { key: "pending", label: "Awaiting review", icon: Clock3 },
  { key: "rating", label: "Average rating", icon: Star },
] as const;

export default function AgentHome() {
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0] || "there";
  const {
    data: listings = [],
    isLoading: listingsLoading,
    isError: listingsError,
    refetch: refetchListings,
  } = useMyListings();
  const {
    data: verification,
    isLoading: verificationLoading,
    isError: verificationError,
    refetch: refetchVerification,
  } = useMyVerification();

  const approvedCount = listings.filter(
    (listing) => listing.verificationStatus === "approved" && listing.availability === "available",
  ).length;
  const pendingCount = listings.filter((listing) => listing.verificationStatus === "pending").length;
  const ratedListings = listings.filter((listing) => listing.averageRating !== null);
  const averageRating = ratedListings.length
    ? ratedListings.reduce((total, listing) => total + (listing.averageRating ?? 0), 0) / ratedListings.length
    : null;

  const statValues: Record<(typeof statCards)[number]["key"], string | number> = {
    all: listings.length,
    live: approvedCount,
    pending: pendingCount,
    rating: averageRating === null ? "—" : averageRating.toFixed(1),
  };

  const application = verification?.application;
  const verificationMessage = verificationError
    ? "We couldn’t check your verification status."
    : verificationLoading
      ? "Checking your verification status…"
      : application?.status === "approved"
        ? "Your identity has been verified."
        : application?.status === "pending"
          ? "Your documents are with the team for review."
          : application?.status === "rejected"
            ? "Your application needs attention before you can continue."
            : "Complete identity verification to prepare your account for publishing.";

  const verificationAction = application?.status === "pending"
    ? "Check status"
    : application?.status === "approved"
      ? "View verification"
      : "Start verification";

  return (
    <div className="min-h-screen bg-cream font-grotesk text-ink dark:bg-background dark:text-foreground">
      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-red">Agent workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">Welcome back, {firstName}.</h1>
            <p className="mt-2 max-w-2xl text-base leading-7 text-ink/70 dark:text-muted-foreground sm:text-lg">
              Keep your properties moving and help people find a place to call home.
            </p>
          </div>
          <Link
            to="/dashboard/agent/create-listing"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-red px-5 py-3 font-bold text-white shadow-pop transition hover:-translate-y-0.5 hover:shadow-none dark:border-border"
          >
            <HousePlus size={19} /> Create a listing
          </Link>
        </header>

        <section aria-label="Listing overview" className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map(({ key, label, icon: Icon }) => (
            <article key={key} className="rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-ink/65 dark:text-muted-foreground">{label}</p>
                <span className="flex size-10 items-center justify-center rounded-lg border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold">
                {listingsLoading ? "…" : listingsError ? "—" : statValues[key]}
              </p>
            </article>
          ))}
        </section>

        {listingsError && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-red/30 bg-white p-4 text-sm dark:bg-card">
            <p className="text-ink/75 dark:text-muted-foreground">Could not load your listings.</p>
            <button type="button" onClick={() => refetchListings()} className="font-bold text-red underline underline-offset-4">
              Try again
            </button>
          </div>
        )}

        <div className="mt-7 grid gap-5 lg:grid-cols-[1.35fr_0.85fr]">
          <section aria-labelledby="agent-listings-title" className="rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0] sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.14em] text-red">Your portfolio</p>
                <h2 id="agent-listings-title" className="mt-1 text-2xl font-bold">My listings</h2>
                <p className="mt-1 text-sm text-ink/70 dark:text-muted-foreground">Keep an eye on your property details and review status.</p>
              </div>
              <Link to="/dashboard/agent/listings" className="inline-flex items-center gap-2 font-bold text-red hover:underline">
                View all <ArrowRight size={17} />
              </Link>
            </div>

            {listingsLoading ? (
              <p aria-live="polite" className="mt-6 rounded-xl bg-cream p-6 text-center text-sm text-ink/65 dark:bg-secondary dark:text-muted-foreground">
                Loading your listings…
              </p>
            ) : listingsError ? (
              <p className="mt-6 rounded-xl bg-cream p-6 text-center text-sm text-ink/65 dark:bg-secondary dark:text-muted-foreground">
                Your listings will appear here once they can be loaded.
              </p>
            ) : listings.length === 0 ? (
              <div className="mt-6 flex flex-col items-center rounded-xl border-2 border-dashed border-ink/25 px-5 py-9 text-center dark:border-border">
                <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
                  <Building2 size={22} />
                </span>
                <h3 className="mt-4 text-lg font-bold">Your first listing starts here</h3>
                <p className="mt-1 max-w-sm text-sm leading-6 text-ink/70 dark:text-muted-foreground">
                  Add a property to start building your portfolio on Doorstep.
                </p>
                <Link to="/dashboard/agent/create-listing" className="mt-4 inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-red px-4 py-2.5 font-bold text-white shadow-pop dark:border-border">
                  Create your first listing <ArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-ink/10 dark:divide-border">
                {listings.slice(0, 5).map((listing) => (
                  <Link
                    key={listing.id}
                    to={`/dashboard/agent/listings/${listing.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{listing.title}</span>
                      <span className="mt-1 block text-sm text-ink/65 dark:text-muted-foreground">
                        {[listing.neighbourhood, listing.city].filter(Boolean).join(", ")} · {formatNaira(listing.price)}
                      </span>
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                      listing.verificationStatus === "approved"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
                        : listing.verificationStatus === "pending"
                          ? "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
                          : listing.verificationStatus === "rejected"
                            ? "bg-red/10 text-red"
                            : "bg-cream text-ink/70 dark:bg-secondary dark:text-muted-foreground"
                    }`}>
                      {listing.verificationStatus === "not_required"
                        ? "Not required"
                        : listing.verificationStatus.charAt(0).toUpperCase() + listing.verificationStatus.slice(1)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <aside className="flex flex-col gap-4">
            <section aria-labelledby="agent-verification-title" className="rounded-2xl border-2 border-ink bg-blush p-5 shadow-pop dark:border-border dark:bg-secondary dark:shadow-[3px_3px_0_#faf7f0] sm:p-6">
              <span className="flex size-11 items-center justify-center rounded-xl border-2 border-ink bg-white dark:border-border dark:bg-card">
                <ShieldCheck size={21} />
              </span>
              <h2 id="agent-verification-title" className="mt-4 text-xl font-bold">Identity verification</h2>
              <p className="mt-2 text-sm leading-6 text-ink/75 dark:text-muted-foreground ">{verificationMessage}</p>
              {verificationError ? (
                <button type="button" onClick={() => refetchVerification()} className="mt-4 inline-flex items-center gap-2 font-bold text-red underline underline-offset-4">
                  Try again <ArrowRight size={16} />
                </button>
              ) : (
                <Link to="/dashboard/agent/verify-identity" className="mt-4 inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-4 py-2.5 font-bold shadow-pop cursor-pointer hover:shadow-none hover:scale-95 transition-all dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]">
                  {verificationAction} <ArrowRight size={16} />
                </Link>
              )}
            </section>

            <section aria-labelledby="agent-next-title" className="rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0] sm:p-6">
              <h2 id="agent-next-title" className="text-xl font-bold">Keep things moving</h2>
              <p className="mt-1 text-sm leading-6 text-ink/70 dark:text-muted-foreground">Quick access to the tools you use most.</p>
              <div className="mt-4 grid gap-2">
                <Link to="/dashboard/agent/applications" className="flex items-center justify-between rounded-lg border border-ink/15 p-3 font-semibold transition hover:bg-cream dark:border-border dark:hover:bg-secondary">
                  <span className="flex items-center gap-2"><ClipboardList size={18} /> Applications</span>
                  <ArrowRight size={17} className="text-red" />
                </Link>
                <Link to="/dashboard/agent/listings" className="flex items-center justify-between rounded-lg border border-ink/15 p-3 font-semibold transition hover:bg-cream dark:border-border dark:hover:bg-secondary">
                  <span className="flex items-center gap-2"><Building2 size={18} /> Manage listings</span>
                  <ArrowRight size={17} className="text-red" />
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
