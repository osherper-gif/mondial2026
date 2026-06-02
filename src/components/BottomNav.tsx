import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { routePaths } from '../routes/routePaths';
import { permissionsService } from '../services/permissionsService';

interface NavItem {
  path: string;
  icon: string;
  label: string;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { path: routePaths.sigmabitGroup, icon: '🏢', label: 'קבוצה' },
  { path: routePaths.predictions, icon: '⚽', label: 'ניחושים' },
  { path: routePaths.leaderboard, icon: '🏆', label: 'דירוג' },
  { path: routePaths.sigmabitGroupMessages, icon: '💬', label: 'הודעות' },
  { path: routePaths.sigmabitGroupAdmin, icon: '⚙️', label: 'ניהול', adminOnly: true },
];

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, memberships } = useApp();

  const items = NAV_ITEMS.filter((item) =>
    !item.adminOnly || permissionsService.canAccessGroupAdmin(currentUser, memberships),
  );

  return (
    <nav className="bottom-nav" style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      height: 'var(--bottom-nav-height)',
      background: 'rgba(10,31,10,0.97)',
      backdropFilter: 'blur(12px)',
      borderTop: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'stretch',
      zIndex: 100,
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {items.map((item) => {
        const active = location.pathname === item.path;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              background: 'none',
              color: active ? 'var(--color-green-primary)' : 'var(--color-text-muted)',
              transition: 'all var(--transition-fast)',
              position: 'relative',
              minWidth: 0,
            }}
          >
            {active && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: '20%',
                right: '20%',
                height: '2px',
                background: 'var(--gradient-green)',
                borderRadius: '0 0 4px 4px',
              }} />
            )}
            <span style={{ fontSize: '20px', lineHeight: 1 }}>{item.icon}</span>
            <span style={{
              fontSize: 'var(--font-size-xs)',
              fontWeight: active ? 'var(--font-weight-semibold)' as any : 'var(--font-weight-normal)' as any,
              letterSpacing: 0,
              whiteSpace: 'nowrap',
            }}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
