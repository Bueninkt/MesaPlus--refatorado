import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { DEFAULT_ROUTE_BY_ROLE } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';

export function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const fallbackRoute = DEFAULT_ROUTE_BY_ROLE[role] || '/';
    return <Navigate to={fallbackRoute} replace />;
  }

  return children || <Outlet />;
}
