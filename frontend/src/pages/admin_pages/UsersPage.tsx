import { useState } from "react";
import { useUser } from "@clerk/react";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { useManageUser } from "@/hooks/useManageUser";
import LoadingPage from "../LoadingPage";

const filters = ["all", "student", "agent", "landlord", "admin"] as const;

const button =
  "cursor-pointer rounded-xl border-2 border-ink px-4 py-2 text-sm font-bold capitalize shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50";

export default function UsersPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState<{ id: string; action: "suspend" | "admin" } | null>(null);
  const { user: me } = useUser();
  const { data: users = [], isLoading, isError } = useAdminUsers();
  const { mutate, isPending } = useManageUser();

  if (isLoading) return <LoadingPage />;
  if (isError) return <p className="p-6 text-ink">Could not load users.</p>;

  const term = search.trim().toLowerCase();
  const visible = users.filter(
    (u) =>
      (filter === "all" || u.role === filter) &&
      [u.firstName, u.lastName, u.email].join(" ").toLowerCase().includes(term),
  );

  return (
    <div className="mx-auto max-w-4xl p-4 font-grotesk text-ink md:p-6">
      <h1 className="text-2xl font-bold">Users</h1>
      <p className="mt-1 text-sm text-ink/70">
        {visible.length} of {users.length}
      </p>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email"
        aria-label="Search users"
        className="mt-5 w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-sm outline-none focus:border-red"
      />

      <div className="mt-4 flex flex-wrap gap-3">
        {filters.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`${button} ${filter === value ? "bg-red text-white" : "bg-white"}`}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {visible.length === 0 && (
          <p className="rounded-2xl bg-blush p-8 text-center">No users found.</p>
        )}

        {visible.map((u) => {
          const name = [u.firstName, u.lastName].filter(Boolean).join(" ") || "Unnamed user";
          const isMe = u.email === me?.primaryEmailAddress?.emailAddress;
          const asking = confirm?.id === u.id ? confirm.action : null;

          return (
            <article
              key={u.id}
              className="rounded-3xl border border-ink/15 bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold">{name}</h2>
                <span className="rounded-full bg-blush px-3 py-1 text-xs font-medium capitalize text-red">
                  {u.role ?? "no role"}
                </span>
                {u.isSuspended && (
                  <span className="rounded-full bg-red px-3 py-1 text-xs font-medium text-white">
                    Suspended
                  </span>
                )}
              </div>

              <p className="mt-2 break-words text-sm text-ink/70">
                {[u.email, u.phone].filter(Boolean).join(" · ")}
              </p>
              {(u.role === "agent" || u.role === "landlord") && (
                <p className="text-sm text-ink/70">
                  Verification: {u.verificationStatus.replace("_", " ")} · Listings: {u.listingCount}
                </p>
              )}

              {!isMe && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {asking ? (
                    <>
                      <span className="text-sm font-semibold">
                        {asking === "admin" ? `Make ${name} an admin?` : `Suspend ${name}?`}
                      </span>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          mutate(
                            asking === "admin"
                              ? { id: u.id, action: "admin" }
                              : { id: u.id, action: "suspension", suspended: true },
                          );
                          setConfirm(null);
                        }}
                        className={`${button} bg-red text-white`}
                      >
                        Confirm
                      </button>
                      <button type="button" onClick={() => setConfirm(null)} className={`${button} bg-white`}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          u.isSuspended
                            ? mutate({ id: u.id, action: "suspension", suspended: false })
                            : setConfirm({ id: u.id, action: "suspend" })
                        }
                        className={`${button} bg-white`}
                      >
                        {u.isSuspended ? "Reactivate" : "Suspend"}
                      </button>
                      {u.role !== "admin" && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setConfirm({ id: u.id, action: "admin" })}
                          className={`${button} bg-blush`}
                        >
                          Make admin
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}