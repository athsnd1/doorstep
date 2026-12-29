import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  Flag,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { useAdminListings } from "../../hooks/useAdminListings";
import { useAdminUsers } from "../../hooks/useAdminUsers";
import { usePendingApplications } from "../../hooks/useVerification";
import { usePendingListings } from "../../hooks/useListings";
import { useSupportTickets } from "../../hooks/useSupportTickets";

const overviewCards = [
  {
    key: "users",
    label: "Registered users",
    icon: Users,
    path: "/dashboard/admin/users",
    action: "Manage users",
  },
  {
    key: "listings",
    label: "All listings",
    icon: Building2,
    path: "/dashboard/admin/listings",
    action: "View listings",
  },
  {
    key: "approvals",
    label: "Listing approvals",
    icon: ClipboardCheck,
    path: "/dashboard/admin/approvals",
    action: "Review listings",
  },
  {
    key: "verification",
    label: "Identity reviews",
    icon: BadgeCheck,
    path: "/dashboard/admin/verification",
    action: "Review applications",
  },
  {
    key: "reports",
    label: "Open reports",
    icon: Flag,
    path: "/dashboard/admin/reports",
    action: "Open reports",
  },
] as const;

export default function AdminHome() {
  const usersQuery = useAdminUsers();
  const listingsQuery = useAdminListings();
  const approvalsQuery = usePendingListings();
  const verificationQuery = usePendingApplications();
  const ticketsQuery = useSupportTickets();

  const counts = {
    users: usersQuery.data?.length,
    listings: listingsQuery.data?.length,
    approvals: approvalsQuery.data?.length,
    verification: verificationQuery.data?.length,
    reports: ticketsQuery.data?.filter((ticket) => ticket.status === "open").length,
  };
  const queryStates = {
    users: usersQuery,
    listings: listingsQuery,
    approvals: approvalsQuery,
    verification: verificationQuery,
    reports: ticketsQuery,
  };

  return (
    <div className="min-h-screen bg-cream font-grotesk text-ink dark:bg-background dark:text-foreground">
      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-red">Doorstep operations</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">Admin overview</h1>
            <p className="mt-2 max-w-2xl text-base leading-7 text-ink/70 dark:text-muted-foreground sm:text-lg">
              Keep the marketplace moving. Review new activity and jump into the work that needs attention.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]">
            <span className="size-2.5 rounded-full bg-green-500" />
            Admin workspace
          </span>
        </header>

        <section aria-label="Marketplace overview" className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {overviewCards.map(({ key, label, icon: Icon, path, action }) => {
            const query = queryStates[key];
            const count = counts[key];

            return (
              <article key={key} className="flex min-h-44 flex-col rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold leading-5 text-ink/65 dark:text-muted-foreground">{label}</p>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
                    <Icon size={18} />
                  </span>
                </div>
                <p className="mt-4 text-3xl font-bold">
                  {query.isLoading ? "…" : query.isError ? "—" : count ?? 0}
                </p>
                <Link to={path} className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-bold text-red hover:underline">
                  {action} <ArrowRight size={16} />
                </Link>
              </article>
            );
          })}
        </section>

        <section aria-labelledby="admin-queues-title" className="mt-9">
          <div className="mb-4">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-red">Your review desk</p>
            <h2 id="admin-queues-title" className="mt-1 text-2xl font-bold sm:text-3xl">Queues that need a look</h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <QueueCard
              icon={ClipboardCheck}
              title="Listing approvals"
              description="Review new properties before they reach students."
              count={counts.approvals}
              isLoading={approvalsQuery.isLoading}
              isError={approvalsQuery.isError}
              onRetry={() => approvalsQuery.refetch()}
              to="/dashboard/admin/approvals"
              action="Open approvals"
            />
            <QueueCard
              icon={BadgeCheck}
              title="Identity verification"
              description="Review verification applications from property professionals."
              count={counts.verification}
              isLoading={verificationQuery.isLoading}
              isError={verificationQuery.isError}
              onRetry={() => verificationQuery.refetch()}
              to="/dashboard/admin/verification"
              action="Open verification"
            />
            <QueueCard
              icon={Flag}
              title="Reports & complaints"
              description="Follow up on open issues sent in by Doorstep users."
              count={counts.reports}
              isLoading={ticketsQuery.isLoading}
              isError={ticketsQuery.isError}
              onRetry={() => ticketsQuery.refetch()}
              to="/dashboard/admin/reports"
              action="Open reports"
            />
          </div>
        </section>

        <section aria-labelledby="admin-listings-title" className="mt-9 rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0] sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-red">Marketplace pulse</p>
              <h2 id="admin-listings-title" className="mt-1 text-2xl font-bold">Recently added listings</h2>
              <p className="mt-1 text-sm text-ink/70 dark:text-muted-foreground">A quick look at the latest properties shared on Doorstep.</p>
            </div>
            <Link to="/dashboard/admin/listings" className="inline-flex items-center gap-2 font-bold text-red hover:underline">
              All listings <ArrowRight size={17} />
            </Link>
          </div>

          {listingsQuery.isLoading ? (
            <p aria-live="polite" className="mt-5 rounded-xl bg-cream p-6 text-center text-sm text-ink/65 dark:bg-secondary dark:text-muted-foreground">
              Loading marketplace listings…
            </p>
          ) : listingsQuery.isError ? (
            <div className="mt-5 rounded-xl bg-cream p-6 text-center dark:bg-secondary">
              <p className="text-sm text-ink/70 dark:text-muted-foreground">Could not load marketplace listings.</p>
              <button type="button" onClick={() => listingsQuery.refetch()} className="mt-3 font-bold text-red underline underline-offset-4">
                Try again
              </button>
            </div>
          ) : listingsQuery.data?.length ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-ink/60 dark:border-border dark:text-muted-foreground">
                    <th scope="col" className="pb-3 pr-4 font-semibold">Property</th>
                    <th scope="col" className="pb-3 pr-4 font-semibold">Area</th>
                    <th scope="col" className="pb-3 pr-4 font-semibold">Owner</th>
                    <th scope="col" className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {listingsQuery.data.slice(0, 5).map((listing) => (
                    <tr key={listing.id} className="border-b border-ink/10 last:border-0 dark:border-border">
                      <td className="py-4 pr-4">
                        <Link to={`/dashboard/admin/listings/${listing.id}`} className="font-bold hover:text-red">
                          {listing.title}
                        </Link>
                      </td>
                      <td className="py-4 pr-4 text-ink/70 dark:text-muted-foreground">
                        {[listing.neighbourhood, listing.city].filter(Boolean).join(", ")}
                      </td>
                      <td className="py-4 pr-4 text-ink/70 dark:text-muted-foreground">
                        {[listing.ownerFirstName, listing.ownerLastName].filter(Boolean).join(" ") || "—"}
                      </td>
                      <td className="py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                          listing.verificationStatus === "approved"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
                            : listing.verificationStatus === "pending"
                              ? "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
                              : "bg-red/10 text-red"
                        }`}>
                          {listing.verificationStatus.charAt(0).toUpperCase() + listing.verificationStatus.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center rounded-xl border-2 border-dashed border-ink/25 px-5 py-9 text-center dark:border-border">
              <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
                <Building2 size={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold">No listings yet</h3>
              <p className="mt-1 text-sm text-ink/70 dark:text-muted-foreground">New properties will appear here as the marketplace grows.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

type QueueCardProps = {
  icon: typeof ClipboardCheck;
  title: string;
  description: string;
  count: number | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  to: string;
  action: string;
};

function QueueCard({
  icon: Icon,
  title,
  description,
  count,
  isLoading,
  isError,
  onRetry,
  to,
  action,
}: QueueCardProps) {
  return (
    <article className="flex min-h-52 flex-col rounded-2xl border-2 border-ink bg-white p-5 shadow-pop dark:border-border dark:bg-card dark:shadow-[3px_3px_0_#faf7f0]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-ink/65 dark:text-muted-foreground">{description}</p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-blush dark:border-border dark:bg-secondary">
          <Icon size={18} />
        </span>
      </div>
      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <p className="text-3xl font-bold">
          {isLoading ? "…" : isError ? "—" : count ?? 0}
          <span className="ml-2 text-sm font-medium text-ink/60 dark:text-muted-foreground">
            {isError ? "unavailable" : "to review"}
          </span>
        </p>
        {isError ? (
          <button type="button" onClick={onRetry} className="text-sm font-bold text-red underline underline-offset-4">
            Retry
          </button>
        ) : (
          <Link to={to} className="inline-flex items-center gap-1 text-sm font-bold text-red hover:underline">
            {action} <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </article>
  );
}
