import { BadgeCheck, Clock, ShieldAlert } from "lucide-react";
import type { ApprovalStatus } from "../../types/listings";

const CONFIG = {
  pending: {
    icon: Clock,
    label: "Pending review",
    className: "bg-blush text-ink",
  },
  approved: {
    icon: BadgeCheck,
    label: "Approved",
    className: "bg-green-100 text-green-800 border border-green-800",
  },
  rejected: {
    icon: ShieldAlert,
    label: "Rejected",
    className: "bg-blush text-red border border-red",
  },
} as const;

export default function ListingStatusBadge({
  status,
}: {
  status: ApprovalStatus;
}) {
  const key = status === "approved" || status === "rejected" ? status : "pending";
  const { icon: Icon, label, className } = CONFIG[key];

  return (
    <span
      className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${className}`}
    >
      <Icon size={14} />
      {label}
    </span>
  );
}