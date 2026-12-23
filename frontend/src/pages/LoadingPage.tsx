export default function LoadingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream" role="status" aria-label="Loading">
      <span className="sr-only">Loading</span>
      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="size-3 animate-bounce rounded-full bg-red [animation-delay:0ms]" />
        <span className="size-3 animate-bounce rounded-full bg-red [animation-delay:150ms]" />
        <span className="size-3 animate-bounce rounded-full bg-red [animation-delay:300ms]" />
      </div>
    </div>
  );
}