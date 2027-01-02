import { useState } from "react";
import { usePendingApplications } from "@/hooks/useVerification";
import ApplicationCard from "@/components/verification/ApplicationCard";
import ApplicationDetail from "@/components/verification/ApplicationDetail";
import LoadingPage from "../LoadingPage";
import EmptyState from "@/components/EmptyState";

export default function VerificationPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, isLoading, isError, refetch } = usePendingApplications();

  if (isLoading) {
    return <LoadingPage />;
  }

  if (isError) {
    return (
      <div className="p-6">
        <p className="text-ink">Could not load applications.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 rounded-xl border-2 border-ink bg-red px-4 py-2 font-medium text-white shadow-pop cursor-pointer hover:scale-95 hover:shadow-none transition-all"
        >
          Try again
        </button>
      </div>
    );
  }

  const applications = data ?? [];

  // After a decision the application leaves the pending list, so this becomes undefined
  const selected = applications.find((a) => a.id === selectedId);

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-6">
      <header className="mb-6">
        <h1 className="font-grotesk text-2xl font-bold text-ink">
          Verification requests
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          {applications.length === 0
            ? "Nothing waiting for review."
            : `${applications.length} pending`}
        </p>
      </header>

      {applications.length === 0 ? (
        <EmptyState 
          title="All caught up"
          description="New agent and landlord applications will show here"
        />
      ) : (
        <div className="lg:grid lg:grid-cols-[380px_1fr] lg:items-start lg:gap-6">
          <div className={`space-y-3 ${selected ? "hidden lg:block" : ""}`}>
            {applications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                isSelected={application.id === selectedId}
                onSelect={setSelectedId}
              />
            ))}
          </div>

          {selected ? (
            <ApplicationDetail
              key={selected.id}
              application={selected}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="hidden rounded-2xl bg-blush p-8 text-center text-ink lg:block">
              Select an application to review it.
            </div>
          )}
        </div>
      )}
    </div>
  );
}