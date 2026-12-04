import { Navigate, Outlet } from 'react-router-dom';
import { DEFAULT_ROUTE_BY_ROLE } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated) {
    const destination = DEFAULT_ROUTE_BY_ROLE[role] || '/';
    return <Navigate to={destination} replace />;
  }

  return children || <Outlet />;
}
