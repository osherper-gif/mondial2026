import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './app/AppContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { LandingPage } from './pages/LandingPage';
import { ProfileSetupPage } from './pages/ProfileSetupPage';
import { HomePage } from './pages/HomePage';
import { PredictionsPage } from './pages/PredictionsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { RulesPage } from './pages/RulesPage';
import { GroupAdminPage } from './pages/GroupAdminPage';
import { SuperAdminPage } from './pages/SuperAdminPage';
import './styles/global.css';

const SHELL_ROUTES = ['/home','/predictions','/leaderboard','/rules','/admin','/super-admin'];

const AppShell: React.FC = () => {
  const { isLoggedIn, currentUser } = useApp();
  const location = useLocation();
  const showShell = SHELL_ROUTES.includes(location.pathname);

  return (
    <>
      {showShell && <Header />}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/profile-setup" element={<ProfileSetupPage />} />
          <Route path="/home" element={isLoggedIn ? <HomePage /> : <Navigate to="/" />} />
          <Route path="/predictions" element={isLoggedIn ? <PredictionsPage /> : <Navigate to="/" />} />
          <Route path="/leaderboard" element={isLoggedIn ? <LeaderboardPage /> : <Navigate to="/" />} />
          <Route path="/rules" element={isLoggedIn ? <RulesPage /> : <Navigate to="/" />} />
          <Route path="/admin" element={
            isLoggedIn && (currentUser?.role === 'group_admin' || currentUser?.role === 'super_admin')
              ? <GroupAdminPage />
              : <Navigate to="/home" />
          } />
          <Route path="/super-admin" element={
            isLoggedIn && currentUser?.role === 'super_admin'
              ? <SuperAdminPage />
              : <Navigate to="/home" />
          } />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      {showShell && isLoggedIn && <BottomNav />}
    </>
  );
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
