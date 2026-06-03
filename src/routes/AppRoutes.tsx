import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { AccessibilityMenu } from '../components/AccessibilityMenu';
import { AppFooter } from '../components/AppFooter';
import { BottomNav } from '../components/BottomNav';
import { DesktopSidebar } from '../components/DesktopSidebar';
import { Header } from '../components/Header';
import { DisclaimerPage } from '../pages/DisclaimerPage';
import { GroupAdminPage } from '../pages/GroupAdminPage';
import { GroupSelectionPage } from '../pages/GroupSelectionPage';
import { GroupMessagesPage } from '../pages/GroupMessagesPage';
import { HomePage } from '../pages/HomePage';
import { LandingPage } from '../pages/LandingPage';
import { LeaderboardPage } from '../pages/LeaderboardPage';
import { PredictionsPage } from '../pages/PredictionsPage';
import { ProfileSetupPage } from '../pages/ProfileSetupPage';
import { RulesPage } from '../pages/RulesPage';
import { SigmabitGroupPage } from '../pages/SigmabitGroupPage';
import { SuperAdminPage } from '../pages/SuperAdminPage';
import { AdminRoute } from './AdminRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { isShellRoutePath, routePaths } from './routePaths';

const withProtectedRoute = (children: React.ReactNode) => (
  <ProtectedRoute>{children}</ProtectedRoute>
);

const withAdminRoute = (
  children: React.ReactNode,
  requiredRole: 'SUPER_ADMIN' | 'GROUP_ADMIN',
  groupId?: string,
) => (
  <ProtectedRoute>
    <AdminRoute requiredRole={requiredRole} groupId={groupId}>{children}</AdminRoute>
  </ProtectedRoute>
);

export const AppRoutes: React.FC = () => {
  const { isLoggedIn } = useApp();
  const location = useLocation();
  const showShell = isShellRoutePath(location.pathname);
  const groupSidebarPaths: string[] = [
    routePaths.sigmabitGroup,
    routePaths.sigmabitGroupAdmin,
    routePaths.sigmabitGroupMessages,
    routePaths.sigmabitGroupPredictions,
    routePaths.sigmabitGroupLeaderboard,
    routePaths.sigmabitGroupRules,
    routePaths.gniveiHadaatGroup,
    routePaths.gniveiHadaatGroupAdmin,
    routePaths.gniveiHadaatGroupMessages,
    routePaths.gniveiHadaatGroupPredictions,
    routePaths.gniveiHadaatGroupLeaderboard,
    routePaths.gniveiHadaatGroupRules,
    routePaths.predictions,
    routePaths.leaderboard,
    routePaths.rules,
    routePaths.groupAdmin,
    routePaths.superAdmin,
  ];
  const showGroupSidebar = isLoggedIn && groupSidebarPaths.includes(location.pathname);

  return (
    <>
      <AccessibilityMenu />
      {showShell && <Header />}
      {showShell && showGroupSidebar && <DesktopSidebar />}
      <main className={showGroupSidebar ? 'app-main app-main--with-sidebar' : 'app-main'} style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: showShell ? 'calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + var(--space-4))' : undefined,
      }}>
        <Routes>
          <Route path={routePaths.landing} element={<LandingPage />} />
          <Route path={routePaths.disclaimer} element={<DisclaimerPage />} />
          <Route path={routePaths.profileSetup} element={<ProfileSetupPage />} />
          <Route path={routePaths.selectGroup} element={withProtectedRoute(<GroupSelectionPage />)} />
          <Route path={routePaths.groups} element={withProtectedRoute(<GroupSelectionPage />)} />
          <Route path={routePaths.sigmabitGroup} element={withProtectedRoute(<SigmabitGroupPage groupId="sigmabit" />)} />
          <Route path={routePaths.sigmabitGroupMessages} element={withProtectedRoute(<GroupMessagesPage groupId="sigmabit" />)} />
          <Route path={routePaths.sigmabitGroupPredictions} element={withProtectedRoute(<PredictionsPage groupId="sigmabit" />)} />
          <Route path={routePaths.sigmabitGroupLeaderboard} element={withProtectedRoute(<LeaderboardPage groupId="sigmabit" />)} />
          <Route path={routePaths.sigmabitGroupRules} element={withProtectedRoute(<RulesPage />)} />
          <Route path={routePaths.gniveiHadaatGroup} element={withProtectedRoute(<SigmabitGroupPage groupId="gnivei-hadaat" />)} />
          <Route path={routePaths.gniveiHadaatGroupMessages} element={withProtectedRoute(<GroupMessagesPage groupId="gnivei-hadaat" />)} />
          <Route path={routePaths.gniveiHadaatGroupPredictions} element={withProtectedRoute(<PredictionsPage groupId="gnivei-hadaat" />)} />
          <Route path={routePaths.gniveiHadaatGroupLeaderboard} element={withProtectedRoute(<LeaderboardPage groupId="gnivei-hadaat" />)} />
          <Route path={routePaths.gniveiHadaatGroupRules} element={withProtectedRoute(<RulesPage />)} />
          <Route path={routePaths.home} element={withProtectedRoute(<HomePage />)} />
          <Route path={routePaths.predictions} element={withProtectedRoute(<PredictionsPage />)} />
          <Route path={routePaths.leaderboard} element={withProtectedRoute(<LeaderboardPage />)} />
          <Route path={routePaths.rules} element={withProtectedRoute(<RulesPage />)} />
          <Route
            path={routePaths.sigmabitGroupAdmin}
            element={withAdminRoute(<GroupAdminPage groupId="sigmabit" />, 'GROUP_ADMIN', 'sigmabit')}
          />
          <Route
            path={routePaths.gniveiHadaatGroupAdmin}
            element={withAdminRoute(<GroupAdminPage groupId="gnivei-hadaat" />, 'GROUP_ADMIN', 'gnivei-hadaat')}
          />
          <Route
            path={routePaths.groupAdmin}
            element={withAdminRoute(<GroupAdminPage groupId="sigmabit" />, 'GROUP_ADMIN', 'sigmabit')}
          />
          <Route
            path={routePaths.superAdmin}
            element={withAdminRoute(<SuperAdminPage />, 'SUPER_ADMIN')}
          />
          <Route path="*" element={<Navigate to={routePaths.landing} replace />} />
        </Routes>
        <AppFooter />
      </main>
      {showShell && isLoggedIn && <BottomNav />}
    </>
  );
};
