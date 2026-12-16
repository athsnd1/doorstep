import { NavLink } from 'react-router';
import { MoreHorizontal } from 'lucide-react';
import { navigation, type Role } from '../config/navigation';

interface Props {
  role: Role;
  badges: Record<string, number>;
  onMore: () => void;
}

export default function BottomNavbar({ role, badges, onMore }: Props) {
  const home = `/dashboard/${role}`;
  const tabs = navigation[role].filter((item) => item.tab);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around rounded-t-2xl border-t border-ink/15 bg-white pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden font-grotesk">
      {tabs.map(({ key, label, short, path, icon: Icon }) => (
        <NavLink
          key={key}
          to={path}
          end={path === home}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 text-[11px] ${
              isActive ? 'font-bold text-primary' : 'text-ink'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={`relative flex rounded-full px-4 py-0.5 ${
                  isActive ? 'bg-blush' : ''
                }`}
              >
                <Icon size={20} />
                {badges[key] > 0 && (
                  <span className="absolute right-2 top-0 h-2 w-2 rounded-full bg-primary" />
                )}
              </span>
              {short ?? label}
            </>
          )}
        </NavLink>
      ))}

      <button onClick={onMore} className="flex flex-col items-center gap-0.5 text-[11px]">
        <span className="flex px-4 py-0.5">
          <MoreHorizontal size={20} />
        </span>
        More
      </button>
    </nav>
  );
}