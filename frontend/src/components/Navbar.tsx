import { Bell } from 'lucide-react';
import { roleLabels, type Role } from '../config/navigation';
import { useNavigate } from 'react-router';
import { AccountButton } from './AccountButton';
import VerificationBadge from './verification/VerificationBadge';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface Props {
  role: Role;
  hasNotifications: boolean;
}

export default function Navbar({ role, hasNotifications }: Props) {
  
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const statusLabel = isOnline ? 'Online' : 'Offline';
  
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-cream/90 px-4 py-3.5 mx-2 backdrop-blur font-grotesk border-b border-ink/15">
      <span className="text-lg font-bold">
        <span className="lg:hidden flex items-center gap-1">
          <img src="/logo-128.png" alt="" className="h-6 w-6" />
          Doorstep
        </span>
        <span className="hidden lg:inline">{roleLabels[role]} Dashboard</span>
      </span>

      <div className="flex items-center gap-3">
        
        {(role === 'agent' || role === 'landlord') && (
          <VerificationBadge role={role} />
        )}
        
<<<<<<< Updated upstream
        <div className="flex w-fit items-center justify-center rounded-full border border-black/70 p-0.5">
          <AccountButton />
=======
        <div className="flex items-center gap-2">
          <AccountButton />
          <span
            role="status"
            title={statusLabel}
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              isOnline ? 'bg-green-500' : 'bg-orange-500'
            }`}
          >
            <span className="sr-only">{statusLabel}</span>
          </span>
>>>>>>> Stashed changes
        </div>
        
        <button
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-white cursor-pointer hover:bg-blush transition-all" onClick={() => navigate(`/dashboard/${role}/notifications`)}
        >
          <Bell size={18} />
          {hasNotifications && (
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-red" />
          )}
        </button>

        {/*<span className="rounded-full bg-blush px-3 py-1 text-sm font-medium">
          {roleLabels[role]}
        </span>*/}
      </div>
    </header>
  );
}