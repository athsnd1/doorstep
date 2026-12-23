type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

const base =
  "flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-medium transition-all hover:scale-95 disabled:cursor-not-allowed disabled:opacity-50";

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  // Up to five page numbers around the current page
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${base} border-ink/15 bg-white text-ink`}
      >
        Previous
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          aria-current={p === page ? "page" : undefined}
          className={`${base} ${
            p === page
              ? "border-red bg-red text-white"
              : "border-ink/15 bg-white text-ink"
          }`}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${base} border-ink/15 bg-white text-ink`}
      >
        Next
      </button>
    </nav>
  );
}