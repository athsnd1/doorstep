import { Link } from "react-router";
import { TriangleAlert } from "lucide-react";

interface ErrorPageProps {
  title?: string;
  message?: string;
  /** Pass a refetch function to show a "Try again" button. */
  onRetry?: () => void;
}

const button =
  "cursor-pointer rounded-xl border-2 border-ink px-4 py-2 font-medium shadow-pop transition-all hover:scale-95 hover:shadow-none";

// Shown when something fails to load.
export default function ErrorPage({
  title = "Something went wrong",
  message = "Check your connection and try again.",
  onRetry,
}: ErrorPageProps) {
  return (
    <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center font-grotesk text-ink">
      <span className="mb-4 flex size-16 items-center justify-center rounded-full border-2 border-ink bg-blush shadow-pop">
        <TriangleAlert className="size-7 text-red" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 max-w-sm text-sm text-ink/70">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {onRetry && (
          <button type="button" onClick={onRetry} className={`${button} bg-red text-white`}>
            Try again
          </button>
        )}
        <Link to="/dashboard" className={`${button} bg-white`}>
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}