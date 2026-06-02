import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { permissionsService } from '../services/permissionsService';
import type { UserProfileRole } from '../domain/user';
import { routePaths } from './routePaths';

interface AdminRouteProps {
  children: ReactNode;
  requiredRole: Extract<UserProfileRole, 'SUPER_ADMIN' | 'GROUP_ADMIN'>;
}

export const AdminRoute = ({ children, requiredRole }: AdminRouteProps) => {
  const { currentUser, memberships } = useApp();

  if (!currentUser) {
    return <Navigate to={routePaths.landing} replace />;
  }

  if (requiredRole === 'SUPER_ADMIN' && permissionsService.canAccessSuperAdmin(currentUser)) {
    return children;
  }

  if (requiredRole === 'GROUP_ADMIN' && permissionsService.canAccessGroupAdmin(currentUser, memberships)) {
    return children;
  }

  return <Navigate to={routePaths.home} replace />;
};
