/**
 * Route Guards
 * Protected and Guest route wrappers for authentication-based routing
 */

import { Navigate, useLocation } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuthContext } from '../contexts/AuthContext';

/**
 * ProtectedRoute - Only accessible when logged in
 * Redirects to login page if user is not authenticated
 * Preserves the intended destination URL for redirect after login
 */
export const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isLoggedIn, user, loading } = useAuthContext();
  const location = useLocation();

  // Show loading spinner while checking auth state
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to appropriate login if not authenticated
  if (!isLoggedIn) {
    // Check if accessing admin routes
    const isAdminRoute = location.pathname.startsWith('/admin');
    const loginPath = isAdminRoute ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  // Check admin role if adminOnly is set
  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/**
 * GuestRoute - Only accessible when logged out
 * Redirects to dashboard/profile if user is already authenticated
 */
export const GuestRoute = ({ children }) => {
  const { isLoggedIn, user, loading } = useAuthContext();
  const location = useLocation();

  // Show loading spinner while checking auth state
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to intended destination or appropriate dashboard if already authenticated
  if (isLoggedIn) {
    // If on admin login and already authenticated as admin, go to admin dashboard
    if (location.pathname === '/admin/login' && user?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    // Otherwise, go to the intended destination or regular dashboard
    const from = location.state?.from || '/dashboard';
    return <Navigate to={from} replace />;
  }

  return children;
};

export default { ProtectedRoute, GuestRoute };
