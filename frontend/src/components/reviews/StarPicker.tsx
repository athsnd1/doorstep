import { useState } from "react";
import { Star } from "lucide-react";

type Props = {
  value: number;
  onChange: (value: number) => void;
};

export default function StarPicker({ value, onChange }: Props) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      onMouseLeave={() => setHover(0)}
      className="flex items-center gap-1"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          className={`cursor-pointer transition-all hover:scale-95 ${
            n <= shown ? "text-red" : "text-ink/25"
          }`}
        >
          <Star size={28} fill={n <= shown ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );
}