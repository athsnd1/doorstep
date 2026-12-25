import { Star } from "lucide-react";

type Props = {
  value: number;
  size?: number;
};

export default function Stars({ value, size = 14 }: Props) {
  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className="flex items-center gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          fill={n <= value ? "currentColor" : "none"}
          className={n <= value ? "text-red" : "text-ink/25"}
        />
      ))}
    </span>
  );
}