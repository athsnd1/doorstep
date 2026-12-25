import { Star } from "lucide-react";

type Props = {
  value: number | null;
  count: number;
};

export default function RatingBadge({ value, count }: Props) {
  if (!value || count === 0) return null;

  return (
    <span
      title={`${value.toFixed(1)} out of 5 from ${count} ${
        count === 1 ? "review" : "reviews"
      }`}
      className="flex shrink-0 items-center gap-1 text-sm font-medium text-ink"
    >
      <Star size={14} fill="currentColor" className="text-red" />
      {value.toFixed(1)}
      <span className="text-xs font-normal text-ink/50">({count})</span>
    </span>
  );
}