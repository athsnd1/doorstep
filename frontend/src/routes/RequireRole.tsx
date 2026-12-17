import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../auth/useAuth';
import LoadingPage from '../pages/LoadingPage';
import type { Role } from '../config/navigation';

export default function RequireRole({ role }: { role: Role }) {
  const { user, isLoaded } = useAuth();

  if (!isLoaded) return <LoadingPage />;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.role) return <Navigate to="/choose-role" replace />;
  if (user.role !== role) return <Navigate to={`/dashboard/${user.role}`} replace />;

  return <Outlet />;
}