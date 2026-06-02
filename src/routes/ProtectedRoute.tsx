import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { permissionsService } from '../services/permissionsService';
import { routePaths } from './routePaths';

interface ProtectedRouteProps {
  children: ReactNode;
}

const hasCompleteProfile = (user: NonNullable<ReturnType<typeof useApp>['currentUser']>): boolean => {
  return Boolean(user.firstName?.trim() && user.lastName?.trim() && user.phone?.trim());
};

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { authLoading, currentUser, hasGroupMembership, isLoggedIn } = useApp();
  const location = useLocation();

  if (authLoading) {
    return null;
  }

  if (!isLoggedIn || !currentUser) {
    return <Navigate to={routePaths.landing} replace />;
  }

  if (!hasCompleteProfile(currentUser)) {
    return <Navigate to={routePaths.profileSetup} replace />;
  }

  const isGroupHubRoute =
    location.pathname === routePaths.selectGroup || location.pathname === routePaths.groups;
  const isSuperAdmin = permissionsService.canAccessSuperAdmin(currentUser);

  if (!isSuperAdmin && !hasGroupMembership && !isGroupHubRoute) {
    return <Navigate to={routePaths.selectGroup} replace />;
  }

  return children;
};
