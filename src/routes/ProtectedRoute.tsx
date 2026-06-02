import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { routePaths } from './routePaths';

interface ProtectedRouteProps {
  children: ReactNode;
}

const hasCompleteProfile = (user: NonNullable<ReturnType<typeof useApp>['currentUser']>): boolean => {
  return Boolean(user.firstName?.trim() && user.lastName?.trim() && user.phone?.trim());
};

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { authLoading, currentUser, isLoggedIn } = useApp();

  if (authLoading) {
    return null;
  }

  if (!isLoggedIn || !currentUser) {
    return <Navigate to={routePaths.landing} replace />;
  }

  if (!hasCompleteProfile(currentUser)) {
    return <Navigate to={routePaths.profileSetup} replace />;
  }

  return children;
};
