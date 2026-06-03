import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { appEnv, isProduction } from '../config/appEnv';
import { getCurrentGroupIdFromPath, getGroupRoutes } from '../routes/groupRouteUtils';
import { routePaths } from '../routes/routePaths';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, showBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const pageTitle = title || getTitleForPath(location.pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate(routePaths.landing, { replace: true });
  };

  const userInitial = currentUser?.firstName?.[0] || currentUser?.email?.[0] || '?';
  const currentGroupId = getCurrentGroupIdFromPath(location.pathname);
  const currentGroupRoutes = getGroupRoutes(currentGroupId);
  const currentGroupHomePath = location.pathname.startsWith('/groups/')
    ? currentGroupRoutes.overview
    : routePaths.groups;

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: 'var(--header-height)',
      background: 'linear-gradient(180deg, rgba(10,31,10,0.98) 0%, rgba(15,43,15,0.95) 100%)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--color-border)',
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      padding: '0 var(--space-4)',
      gap: 'var(--space-3)',
    }}>
      {showBack && (
        <button onClick={() => navigate(-1)} style={{
          background: 'none',
          color: 'var(--color-green-primary)',
          fontSize: '20px',
          padding: 'var(--space-2)',
          borderRadius: 'var(--radius-sm)',
          lineHeight: 1,
        }}>←</button>
      )}

      <button
        type="button"
        onClick={() => navigate(currentGroupHomePath)}
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          background: 'none',
          textAlign: 'right',
        }}
      >
        <span style={{ fontSize: '22px' }}>⚽</span>
        <span style={{
          fontWeight: 'var(--font-weight-bold)' as any,
          fontSize: 'var(--font-size-lg)',
          background: 'var(--gradient-green)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: 0,
          whiteSpace: 'nowrap',
        }}>MONDIAL 2026</span>
      </button>

      <span style={{
        fontSize: 'var(--font-size-md)',
        fontWeight: 'var(--font-weight-semibold)' as any,
        color: 'var(--color-text-secondary)',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        maxWidth: 140,
      }}>{pageTitle}</span>

      {!isProduction && (
        <span style={{
          fontSize: 10,
          fontWeight: 700,
          color: 'var(--color-text-inverse)',
          background: appEnv === 'staging' ? 'rgba(255,193,7,0.9)' : 'rgba(0,200,81,0.8)',
          borderRadius: 999,
          padding: '2px 6px',
          lineHeight: 1.2,
          flexShrink: 0,
        }}>{appEnv.toUpperCase()}</span>
      )}

      {currentUser && (
        <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="תפריט משתמש"
            onClick={() => setMenuOpen((open) => !open)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              background: 'rgba(0,200,81,0.08)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-full)',
              padding: '4px 8px 4px 4px',
              minHeight: 42,
            }}
          >
            <span style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
              border: '2px solid var(--color-green-primary)',
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--gradient-green)',
              color: 'var(--color-text-inverse)',
              fontWeight: 'var(--font-weight-bold)' as any,
              fontSize: 'var(--font-size-sm)',
            }}>
              {currentUser.photoURL
                ? <img src={currentUser.photoURL} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : userInitial}
            </span>
            <span className="user-menu-label" style={{
              color: 'var(--color-text-secondary)',
              fontSize: 'var(--font-size-xs)',
              fontWeight: 700,
            }}>
              תפריט
            </span>
            <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>▾</span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                minWidth: 210,
                background: 'var(--color-surface-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-card)',
                padding: 'var(--space-2)',
              }}
            >
              <div style={{
                padding: 'var(--space-2) var(--space-3)',
                borderBottom: '1px solid var(--color-border)',
                marginBottom: 'var(--space-2)',
              }}>
                <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>
                  {currentUser.firstName} {currentUser.lastName}
                </p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentUser.email}
                </p>
              </div>

              <MenuButton label="פרופיל" icon="👤" onClick={() => navigate(routePaths.profileSetup)} />
              <MenuButton label="הקבוצה שלי" icon="🏢" onClick={() => navigate(currentGroupHomePath)} />
              <MenuButton label="התנתק" icon="🚪" danger onClick={handleLogout} />
            </div>
          )}
        </div>
      )}
    </header>
  );
};

const MenuButton: React.FC<{
  label: string;
  icon: string;
  danger?: boolean;
  onClick: () => void | Promise<void>;
}> = ({ label, icon, danger, onClick }) => (
  <button
    type="button"
    role="menuitem"
    onClick={onClick}
    style={{
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-2)',
      padding: '10px 12px',
      borderRadius: 'var(--radius-sm)',
      background: 'transparent',
      color: danger ? 'var(--color-error)' : 'var(--color-text-secondary)',
      fontWeight: 700,
      fontSize: 'var(--font-size-sm)',
      textAlign: 'right',
    }}
  >
    <span>{icon}</span>
    <span>{label}</span>
  </button>
);

function getTitleForPath(path: string): string {
  const map: Record<string, string> = {
    '/groups': 'קבוצות',
    '/groups/sigmabit': 'סיגמאביט',
    '/groups/sigmabit/admin': 'ניהול קבוצה',
    '/groups/sigmabit/messages': 'הודעות קבוצה',
    '/groups/sigmabit/predictions': 'ניחושים',
    '/groups/sigmabit/leaderboard': 'דירוג',
    '/groups/sigmabit/rules': 'חוקים',
    '/groups/gnivei-hadaat': 'גנבי הדעת',
    '/groups/gnivei-hadaat/admin': 'ניהול קבוצה',
    '/groups/gnivei-hadaat/messages': 'הודעות קבוצה',
    '/groups/gnivei-hadaat/predictions': 'ניחושים',
    '/groups/gnivei-hadaat/leaderboard': 'דירוג',
    '/groups/gnivei-hadaat/rules': 'חוקים',
    '/group-admin': 'ניהול קבוצה',
    '/home': 'בית',
    '/predictions': 'ניחושים',
    '/leaderboard': 'דירוג',
    '/rules': 'חוקים',
    '/super-admin': 'מנהל-על',
    '/profile-setup': 'פרופיל',
    '/select-group': 'קבוצות',
  };
  return map[path] || '';
}
