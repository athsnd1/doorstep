import { lazy } from 'react';

export const ReviewsPage = lazy(() => import("../pages/ReviewsPage"));
export const LoginPage = lazy(() => import('../pages/LoginPage'));
export const SignUpPage = lazy(() => import('../pages/SignUpPage'))
export const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export const AdminHome = lazy(() => import('../pages/admin_pages/AdminHome'));
export const StudentHome = lazy(() => import('../pages/student_pages/StudentHome'));
export const AgentHome = lazy(() => import('../pages/agent_pages/AgentHome'));
export const LandlordHome = lazy(() => import('../pages/landlord_pages/LandlordHome'));

export const NotifsPage = lazy(() => import("../pages/NotificationsPage"));

//admin identity verification page
export const VerificationPage = lazy(() => import("../pages/admin_pages/VerificationPage"));

//landlord and agent identity verification page
export const VerifyIdentityPage = lazy(() => import("../pages/VerifyIdentityPage"));

//landlord and agent listings applications page
export const ListingsApplicationsPage = lazy(() => import("../pages/ListingsApplicationsPage"));

export const CreatePropertyPage = lazy(() => import("../pages/CreateListingPage"));
export const StudentListingsPage = lazy(() => import("../pages/student_pages/StudentListingsPage"));

export const ApprovalsPage = lazy(() => import("../pages/admin_pages/ApprovalsPage"));

export const MyListingsPage = lazy(() => import("../pages/MyListingsPage"));

export const ViewPropertyPage = lazy(() => import("../pages/ViewPropertyPage"));

export const SavedListingsPage = lazy(() => import("../pages/student_pages/SavedListingsPage"));
export const SupportPage = lazy(() => import("../pages/SupportPage"));

export const ReportsPage = lazy(() => import("../pages/admin_pages/ReportsPage"));
export const AllListingsPage = lazy(() => import("../pages/admin_pages/AllListingsPage"));
export const UsersPage = lazy(() => import("../pages/admin_pages/UsersPage"));

export const ProfilePage = lazy(() => import("../pages/ProfilePage"));