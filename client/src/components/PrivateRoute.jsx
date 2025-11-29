import { useSelector } from 'react-redux';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import LoadingOverlay from './LoadingOverlay';

export default function PrivateRoute() {
  const { currentUser, authInitialized } = useSelector((state) => state.user);
  const location = useLocation();

  // Show loading overlay while authentication is being determined
  if (!authInitialized) {
    return <LoadingOverlay />;
  }

  // Check if user is authenticated
  if (!currentUser) {
    // Save the location they were trying to access for redirect after login
    return <Navigate to='/sign-in' state={{ from: location }} />;
  }

  // Check role-based access for specific routes
  if (location.pathname === '/dashboard' && 
      currentUser.role !== 'landlord' && 
      currentUser.role !== 'admin') {
    // Redirect to profile if trying to access dashboard without proper role
    return <Navigate to='/profile' />;
  }

  // User is authenticated and has proper permissions
  return <Outlet />;
}
