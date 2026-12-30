import { BadgeCheck, Clock, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router";
import { useMyVerification } from "@/hooks/useVerification";

interface Props {
  role: "agent" | "landlord";
}

export default function VerificationBadge({ role }: Props) {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useMyVerification();

  // Render nothing while loading or on error, so the navbar never flickers
  if (isLoading || isError) return null;

  const status = data?.application?.status;

  if (status === "approved") {
    return (
      <span className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-800 border border-green-800">
        <BadgeCheck size={16} className="text-green-800" />
        <span className="hidden sm:inline">Verified</span>
      </span>
    );
  }

  if (status === "pending") {
    return (
      <span className="flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-sm font-medium text-ink/70">
        <Clock size={16} />
        <span className="hidden sm:inline">Under review</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate(`/dashboard/${role}/verify-identity`)}
      aria-label="Get verified"
      className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-red px-3 py-1.5 text-sm font-medium text-white shadow-pop cursor-pointer hover:scale-95 hover:shadow-none transition-all"
    >
      <ShieldAlert size={16} />
      <span className="hidden sm:inline">Get verified</span>
    </button>
  );
}