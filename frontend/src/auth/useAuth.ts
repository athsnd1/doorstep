import { useUser, useClerk } from '@clerk/react';
import { navigation, type Role } from '../config/navigation';

export interface User {
  name: string;
  role: Role | null; // null = hasn't chosen a role yet
}

const isRole = (value: unknown): value is Role =>
  typeof value === 'string' && value in navigation;

export function useAuth() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();

  const appUser: User | null = user
    ? {
        name: user.fullName ?? user.primaryEmailAddress?.emailAddress ?? 'User',
        role: isRole(user.publicMetadata.role) ? user.publicMetadata.role : null,
      }
    : null;

  // Re-fetches the user from Clerk so a freshly set role shows up
  const reloadUser = async () => {
    await user?.reload();
  };

  return { isLoaded, user: appUser, signOut, reloadUser };
}