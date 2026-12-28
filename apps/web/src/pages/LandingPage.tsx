import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth-store';
import { LandingPage as LandingDesign } from '../features/landing/LandingPage';

/**
 * Root route: unauthenticated visitors see the (ported) public landing page;
 * already-authenticated users are redirected into the app.
 */
export function LandingPage(): React.JSX.Element {
  const { isAuthenticated, user } = useAuthStore();

  // Show the public page while a saved session is being verified.
  if (isAuthenticated && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <LandingDesign />;
}
