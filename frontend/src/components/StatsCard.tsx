
import type { ReactNode } from "react";

interface StatsCardProps {
  icon: ReactNode;
  stat: string | number;
  description: string;
  backgroundColor: string;
}

export default function StatsCard({
  icon,
  stat,
  description,
  backgroundColor,
}: StatsCardProps) {
  return (
    <div
      className="flex min-h-[140px] w-full flex-col justify-between rounded-xl p-5 shadow-sm"
      style={{ backgroundColor }}
    >
      <div className="flex items-center justify-between">
        <div className="text-gray-700">
          {icon}
        </div>
      </div>

      <div className="mt-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {stat}
        </h2>

        <p className="mt-1 text-sm text-gray-600">
          {description}
        </p>
      </div>
    </div>
  );
}
