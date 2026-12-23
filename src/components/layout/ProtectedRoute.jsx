import { Navigate } from 'react-router-dom';
import { ROLE_HOME_PATH, useAuth } from '../../context/AuthContext';

export function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={ROLE_HOME_PATH[user?.role] || '/login'} replace />;
  }

  return children;
}
