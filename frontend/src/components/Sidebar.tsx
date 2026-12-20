import { NavLink } from 'react-router';
import { X, LogOut } from 'lucide-react';
import { navigation, roleLabels, type Role } from '../config/navigation';
import type { User } from '../auth/useAuth';

interface Props {
  role: Role;
  user: User;
  badges: Record<string, number>;
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export default function Sidebar({ role, user, badges, open, onClose, onLogout }: Props) {
  const home = `/dashboard/${role}`;

  return (
    <>
      {/* Dark overlay behind the menu on mobile */}
      {open && (
        <div className="fixed inset-0 z-40 bg-primary/70 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-4 border-r border-ink/15 bg-white p-4 transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2 pb-4 border-b border-ink/15">
          <span className="flex items-center gap-2 text-2xl font-bold font-grotesk">
            <img src="/logo-128.png" alt="" className="h-8 w-8" />
            Doorstep
          </span>
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu">
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar-scroll flex flex-1 flex-col gap-1 overflow-y-auto pb-1 pr-1.5">
          {navigation[role].map(({ key, label, path, icon: Icon }) => (
            <NavLink
              key={key}
              to={path}
              end={path === home}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-full px-4 py-2.5 transition font-grotesk ${
                  isActive ? 'bg-red text-white' : 'hover:bg-blush'
                }`
              }
            >
              <Icon size={20} />
              {label}
              {badges[key] > 0 && (
                <span className="ml-auto min-w-5 rounded-full bg-red px-1.5 text-center text-xs font-bold text-white">
                  {badges[key]}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 border-t border-ink/15 pt-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-blush font-bold font-grotesk">
            {user.name[0]}
          </span>
          <div className="min-w-0 flex-1 font-grotesk">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="text-xs text-ink/70">{roleLabels[role]}</p>
          </div>
          <button onClick={onLogout} aria-label="Log out" className="rounded-full p-2 hover:bg-blush cursor-pointer">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
    </>
  );
}