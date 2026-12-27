import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { GraduationCap, Briefcase, Building2, type LucideIcon } from 'lucide-react';
import api from '../config/api';
import { useAuth } from '../auth/useAuth';
import LoadingPage from './LoadingPage';

type ChosenRole = 'student' | 'agent' | 'landlord';

const options: { role: ChosenRole; title: string; description: string; icon: LucideIcon }[] = [
  {
    role: 'student',
    title: 'Student',
    description: 'I am looking for accommodation near campus.',
    icon: GraduationCap,
  },
  {
    role: 'agent',
    title: 'Agent',
    description: 'I list and manage properties on behalf of landlords.',
    icon: Briefcase,
  },
  {
    role: 'landlord',
    title: 'Landlord',
    description: 'I own properties and want to rent them out.',
    icon: Building2,
  },
];

async function saveRole(role: ChosenRole) {
  const { data } = await api.post('/api/users/role', { role });
  return data;
}

export default function ChooseRolePage() {
  const [selected, setSelected] = useState<ChosenRole | null>(null);
  const navigate = useNavigate();
  const { user, isLoaded, reloadUser } = useAuth();

  const saveRoleMutation = useMutation({
    mutationFn: saveRole,

    onMutate: () => {
      const toastId = toast.loading('Setting up your account...');
      return { toastId };
    },

    onError: (_error, _variables, context) => {
      toast.error('Could not save your role. Please try again.', { id: context?.toastId });
    },

    onSuccess: async (_data, _variables, context) => {
      await reloadUser(); // pull the new role from Clerk before leaving
      toast.success('All set! Taking you to your dashboard.', { id: context?.toastId });
      navigate('/dashboard', { replace: true });
    },
  });

  if (!isLoaded) return <LoadingPage />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role) return <Navigate to="/dashboard" replace />;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10 font-grotesk text-ink">
      <img src="/logo-128.png" alt="Doorstep" className="mb-6 h-16 w-16" />

      <h1 className="text-center text-3xl font-bold md:text-4xl">How will you use Doorstep?</h1>
      <p className="mt-2 max-w-md text-center text-ink/70">
        Pick the option that fits you best. You will see a dashboard made for it.
      </p>

      <div className="mt-8 grid w-full max-w-3xl gap-4 md:grid-cols-3">
        {options.map(({ role, title, description, icon: Icon }) => {
          const isSelected = selected === role;
          return (
            <button
              key={role}
              type="button"
              aria-pressed={isSelected}
              disabled={saveRoleMutation.isPending}
              onClick={() => setSelected(role)}
              className={`flex flex-col items-start gap-3 rounded-2xl border-2 p-5 text-left cursor-pointer hover:scale-98 hover:shadow-none transition-all ${
                isSelected
                  ? 'border-ink bg-blush shadow-pop'
                  : 'border-ink/15 bg-white hover:border-ink'
              }`}
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink ${
                  isSelected ? 'bg-red text-white' : 'bg-cream'
                }`}
              >
                <Icon size={22} />
              </span>
              <span className="text-lg font-bold">{title}</span>
              <span className="text-sm text-ink/70">{description}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!selected || saveRoleMutation.isPending}
        onClick={() => selected && saveRoleMutation.mutate(selected)}
        className="mt-8 rounded-full border-2 border-ink bg-red px-10 py-3 text-lg font-bold text-white shadow-pop disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none cursor-pointer hover:scale-95 hover:shadow-none transition-all"
      >
        {saveRoleMutation.isPending ? 'Saving...' : 'Continue'}
      </button>

      <p className="mt-4 max-w-md text-center text-xs text-ink/60">
        Agents and landlords are verified by our team before they can publish listings.
      </p>
    </div>
  );
}