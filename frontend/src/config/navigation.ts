import { type LucideIcon,
  LayoutDashboard, Home, Heart, Users, UserSearch, Briefcase,
  MessageSquare, CalendarDays, Star, Bell, User, Settings, HelpCircle,
  BadgeCheck, ShieldCheck, ClipboardCheck, Building2, Flag, Inbox, Plus,
} from 'lucide-react';

export type Role = 'admin' | 'student' | 'agent' | 'landlord';

export interface NavItem {
  key: string;
  label: string;
  short?: string; // shorter label for the bottom bar
  path: string;
  icon: LucideIcon;
  tab?: boolean; // show in the mobile bottom bar
}

export const roleLabels: Record<Role, string> = {
  admin: 'Admin',
  student: 'Student',
  agent: 'Agent',
  landlord: 'Landlord',
};

export const navigation: Record<Role, NavItem[]> = {
  admin: [
    { key: 'overview', label: 'Overview', path: '/dashboard/admin', icon: LayoutDashboard, tab: true },
    { key: 'users', label: 'Users', path: '/dashboard/admin/users', icon: Users, tab: true },
    // { key: 'agents', label: 'Agent Verification', short: 'Agents', path: '/dashboard/admin/agents', icon: BadgeCheck },
    { key: 'verification', label: 'Verification', short: 'Verify', path: '/dashboard/admin/verification', icon: ShieldCheck },
    { key: 'approvals', label: 'Listing Approvals', short: 'Approvals', path: '/dashboard/admin/approvals', icon: ClipboardCheck, tab: true },
    { key: 'listings', label: 'All Listings', path: '/dashboard/admin/listings', icon: Building2 },
    { key: 'reports', label: 'Reports & Complaints', short: 'Reports', path: '/dashboard/admin/reports', icon: Flag, tab: true },
    { key: 'settings', label: 'Settings', path: '/dashboard/admin/settings', icon: Settings },
  ],
  student: [
    { key: 'dashboard', label: 'Dashboard', path: '/dashboard/student', icon: LayoutDashboard, tab: true },
    { key: 'listings', label: 'Listings', path: '/dashboard/student/listings', icon: Home, tab: true },
    { key: 'saved', label: 'Saved Listings', short: 'Saved', path: '/dashboard/student/saved', icon: Heart, tab: true },
    { key: 'agents', label: 'Agents', path: '/dashboard/student/agents', icon: Briefcase },
    { key: 'roommates', label: 'Roommates', path: '/dashboard/student/roommates', icon: UserSearch },
    // { key: 'messages', label: 'Messages', path: '/dashboard/student/messages', icon: MessageSquare, tab: true },
    // { key: 'viewings', label: 'Viewings', path: '/dashboard/student/viewings', icon: CalendarDays },
    // { key: 'reviews', label: 'Reviews', path: '/dashboard/student/reviews', icon: Star },
    { key: 'notifications', label: 'Notifications', path: '/dashboard/student/notifications', icon: Bell },
    // { key: 'profile', label: 'My Profile', path: '/dashboard/student/profile', icon: User },
    // { key: 'settings', label: 'Settings', path: '/dashboard/student/settings', icon: Settings },
    { key: 'help', label: 'Help & Support', path: '/dashboard/student/help', icon: HelpCircle },
  ],
  agent: [
    { key: 'dashboard', label: 'Dashboard', path: '/dashboard/agent', icon: LayoutDashboard, tab: true },
    { key: 'listings', label: 'My Listings', short: 'Listings', path: '/dashboard/agent/listings', icon: Home, tab: true },
    { key: 'create-listing', label: 'Create Listing', short: 'Create', path: '/dashboard/agent/create-listing', icon: Plus },
    { key: 'applications', label: 'Applications', path: '/dashboard/agent/applications', icon: ClipboardCheck },
    { key: 'verification', label: 'Verification', short: 'Verify', path: '/dashboard/agent/verify-identity', icon: ShieldCheck },
    // { key: 'messages', label: 'Messages', path: '/dashboard/agent/messages', icon: MessageSquare, tab: true },
    { key: 'reviews', label: 'Reviews', path: '/dashboard/agent/reviews', icon: Star },
    { key: 'notifications', label: 'Notifications', path: '/dashboard/agent/notifications', icon: Bell, tab: true },
    // { key: 'profile', label: 'Profile', path: '/dashboard/agent/profile', icon: User },
    // { key: 'settings', label: 'Settings', path: '/dashboard/agent/settings', icon: Settings },
    { key: 'help', label: 'Help & Support', path: '/dashboard/agent/help', icon: HelpCircle },
  ],
  landlord: [
    { key: 'dashboard', label: 'Dashboard', path: '/dashboard/landlord', icon: LayoutDashboard, tab: true },
    { key: 'properties', label: 'My Properties', short: 'Properties', path: '/dashboard/landlord/properties', icon: Building2, tab: true },
    { key: 'create-listing', label: 'Create Listing', short: 'Create', path: '/dashboard/landlord/create-listing', icon: Plus },
    { key: 'verification', label: 'Verification', short: 'Verify', path: '/dashboard/landlord/verify-identity', icon: ShieldCheck },
    { key: 'applications', label: 'Applications', path: '/dashboard/landlord/applications', icon: ClipboardCheck },
    // { key: 'inquiries', label: 'Inquiries', path: '/dashboard/landlord/inquiries', icon: Inbox, tab: true },
    // { key: 'messages', label: 'Messages', path: '/dashboard/landlord/messages', icon: MessageSquare, tab: true },
    { key: 'reviews', label: 'Reviews', path: '/dashboard/landlord/reviews', icon: Star },
    { key: 'notifications', label: 'Notifications', path: '/dashboard/landlord/notifications', icon: Bell },
    // { key: 'profile', label: 'Profile', path: '/dashboard/landlord/profile', icon: User },
    // { key: 'settings', label: 'Settings', path: '/dashboard/landlord/settings', icon: Settings },
    { key: 'help', label: 'Help & Support', path: '/dashboard/landlord/help', icon: HelpCircle },
  ],
};