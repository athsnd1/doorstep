import { Skeleton } from "@/components/ui/skeleton";

// The default "muted" colour is too faint on cream, so we tint with ink.
const block = "bg-ink/10 motion-reduce:animate-none";

interface LoadingPageProps {
  /** Turn off when the page already has its own title on screen. */
  showHeader?: boolean;
  cards?: number;
}

export default function LoadingPage({ showHeader = true, cards = 6 }: LoadingPageProps) {
  return (
    <div className="min-h-screen w-full bg-cream" role="status">
      <span className="sr-only">Loading</span>
      <div className="mx-auto max-w-6xl p-4 md:p-6" aria-hidden="true">
        {showHeader && (
          <div className="mb-6 space-y-3">
            <Skeleton className={`${block} h-3 w-32`} />
            <Skeleton className={`${block} h-8 w-56`} />
            <Skeleton className={`${block} h-4 w-full max-w-sm`} />
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: cards }, (_, i) => (
            <div key={i} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-4">
              <Skeleton className={`${block} h-40 w-full rounded-xl`} />
              <Skeleton className={`${block} h-5 w-3/4`} />
              <Skeleton className={`${block} h-4 w-1/2`} />
              <Skeleton className={`${block} h-9 w-28 rounded-xl`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}