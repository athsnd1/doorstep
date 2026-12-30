import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { useAuth } from '../auth/useAuth';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingPage from '../pages/LoadingPage';
import LandingPage from "../pages/LandingPage";
import RequireRole from './RequireRole';
import {
  LoginPage, SignUpPage, NotFoundPage,
  AdminHome, StudentHome, AgentHome, LandlordHome,
  NotifsPage, StudentListingsPage,
  VerificationPage,
  VerifyIdentityPage, ApprovalsPage,
  CreatePropertyPage, ListingsApplicationsPage,
  MyListingsPage, ViewPropertyPage,
  SavedListingsPage, SupportPage, ReportsPage, ReviewsPage,
  AllListingsPage,
  UsersPage, ProfilePage
} from './LazyRoutes';
import ChooseRolePage from '@/pages/ChooseRolePage';

function DashboardRedirect() {
  const { user, isLoaded } = useAuth();
  if (!isLoaded) return <LoadingPage />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role ? `/dashboard/${user.role}` : '/choose-role'} replace />;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login/*" element={<LoginPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />


        <Route path="/choose-role" element={<ChooseRolePage />} />

        <Route path="/dashboard" element={<DashboardRedirect />} />

        <Route path="/dashboard/student" element={<RequireRole role="student" />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<StudentHome />} />
            <Route path="notifications" element={<NotifsPage />} />
            <Route path="listings" element={<StudentListingsPage />} />
            <Route path="listings/:listingId" element={<ViewPropertyPage />} />
            <Route path="saved" element={<SavedListingsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="profile/*" element={<ProfilePage />} />
            <Route path="help" element={<SupportPage />} />
            {/* real student pages go here, above the catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route path="/dashboard/agent" element={<RequireRole role="agent" />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<AgentHome />} />
            <Route path="notifications" element={<NotifsPage />} />
            <Route path="verify-identity" element={<VerifyIdentityPage />} />
            <Route path="applications" element={<ListingsApplicationsPage />} />
            <Route path="create-listing" element={<CreatePropertyPage />} />
            <Route path="listings" element={<MyListingsPage />} />
            <Route path="listings/:listingId" element={<ViewPropertyPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="help" element={<SupportPage />} />
            <Route path="profile/*" element={<ProfilePage />} />
            {/* real agent pages go here, above the catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route path="/dashboard/landlord" element={<RequireRole role="landlord" />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<LandlordHome />} />
            <Route path="notifications" element={<NotifsPage />} />
            <Route path="verify-identity" element={<VerifyIdentityPage />} />
            <Route path="create-listing" element={<CreatePropertyPage />} />
            <Route path="applications" element={<ListingsApplicationsPage />} />
            <Route path="listings" element={<MyListingsPage />} />
            <Route path="listings/:listingId" element={<ViewPropertyPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="std" element={<StudentListingsPage />} />
            <Route path="help" element={<SupportPage />} />
            <Route path="profile/*" element={<ProfilePage />} />
            {/* real landlord pages go here, above the catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route path="/dashboard/admin" element={<RequireRole role="admin" />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="notifications" element={<NotifsPage />} />
            <Route path="verification" element={<VerificationPage />} />
            <Route path="approvals" element={<ApprovalsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="listings" element={<AllListingsPage />} />
            <Route path="profile/*" element={<ProfilePage />} />
            <Route path="listings/:listingId" element={<ViewPropertyPage />} />
            {/* real admin pages go here, above the catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>


      </Routes>
    </Suspense>
  );
}
