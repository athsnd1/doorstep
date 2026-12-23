import { Suspense, useState } from 'react';
import { Outlet } from 'react-router';
import { useAuth } from '../auth/useAuth';
import LoadingPage from '../pages/LoadingPage';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import BottomNavbar from '../components/BottomNavbar';

// Fake counts for now. Real data comes later. should be notifications where status is unread
const badges = { notifications: 2 };

export default function DashboardLayout() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user?.role) return null; // RequireRole already handles this case

  return (
    <div className="min-h-screen bg-cream font-sans text-ink">
      <Sidebar
        role={user.role}
        user={user}
        badges={badges}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={() => signOut()}
      />

      <div className="lg:pl-64">
        <Navbar role={user.role} hasNotifications={badges.notifications > 0} />

        <main className="p-4 pb-24 lg:p-8">
          {/* The current page appears here. Suspense shows the spinner
              while a lazy page downloads, so the sidebar stays on screen. */}
          <Suspense fallback={<LoadingPage />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <BottomNavbar role={user.role} badges={badges} onMore={() => setMenuOpen(true)} />
    </div>
  );
}