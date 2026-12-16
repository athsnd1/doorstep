import { lazy } from 'react';

export const LoginPage = lazy(() => import('../pages/LoginPage'));
export const SignUpPage = lazy(() => import('../pages/SignUpPage'))
export const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export const AdminHome = lazy(() => import('../pages/admin_pages/AdminHome'));
export const StudentHome = lazy(() => import('../pages/student_pages/StudentHome'));
export const AgentHome = lazy(() => import('../pages/agent_pages/AgentHome'));
export const LandlordHome = lazy(() => import('../pages/landlord_pages/LandlordHome'));