import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  /** Usually a button that helps the user fill the empty space. */
  action?: ReactNode;
}

// Shown when a request succeeds but there is no data.
export default function EmptyState({ title, description, icon: Icon = Inbox, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-blush px-6 py-10 text-center text-ink">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full border-2 border-ink bg-white shadow-pop">
        <Icon className="size-6 text-red" aria-hidden="true" />
      </span>
      <h2 className="font-grotesk text-lg font-bold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-ink/70">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}