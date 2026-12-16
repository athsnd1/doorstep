import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream font-sans text-ink">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link
        to="/dashboard"
        className="rounded-full border-2 border-ink bg-primary px-5 py-2 font-bold text-white shadow-pop"
      >
        Go home
      </Link>
    </div>
  );
}