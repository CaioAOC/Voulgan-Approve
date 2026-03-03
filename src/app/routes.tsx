import { createBrowserRouter } from 'react-router';
import { Login } from '@/app/pages/Login';
import { Register } from '@/app/pages/Register';
import { ClientDashboard } from '@/app/pages/ClientDashboard';
import { VideoReview } from '@/app/pages/VideoReview';
import { AdminDashboard } from '@/app/pages/AdminDashboard';
import { NotFound } from '@/app/pages/NotFound';
import {
  RedirectIfAuthenticated,
  RequireAuth,
} from '@/app/components/auth/RouteGuards';

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <RedirectIfAuthenticated>
        <Login />
      </RedirectIfAuthenticated>
    ),
  },
  {
    path: '/register',
    element: (
      <RedirectIfAuthenticated>
        <Register />
      </RedirectIfAuthenticated>
    ),
  },
  {
    path: '/dashboard',
    element: (
      <RequireAuth role="client">
        <ClientDashboard />
      </RequireAuth>
    ),
  },
  {
    path: '/review/:id',
    element: (
      <RequireAuth role="client">
        <VideoReview />
      </RequireAuth>
    ),
  },
  {
    path: '/admin',
    element: (
      <RequireAuth role="admin">
        <AdminDashboard />
      </RequireAuth>
    ),
  },
  {
    path: '*',
    Component: NotFound,
  },
]);
