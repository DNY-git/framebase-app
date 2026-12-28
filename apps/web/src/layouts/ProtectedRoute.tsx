import { Suspense } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/auth-store';

export function ProtectedRoute() {
  const { isAuthenticated, user, isLoadingUser } = useAuthStore();

  const pending = <template data-page-pending="" />;

  if (isLoadingUser) return pending;

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Suspense fallback={pending}>
      <Outlet />
    </Suspense>
  );
}
