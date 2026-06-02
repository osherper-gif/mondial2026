import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { routePaths } from '../routes/routePaths';
import { permissionsService } from '../services/permissionsService';

const navItems = [
  { path: routePaths.sigmabitGroup, icon: '🏢', label: 'סקירה' },
  { path: routePaths.predictions, icon: '⚽', label: 'ניחושים' },
  { path: routePaths.leaderboard, icon: '🏆', label: 'דירוג' },
  { path: routePaths.sigmabitGroupMessages, icon: '💬', label: 'הודעות' },
  { path: routePaths.rules, icon: '📋', label: 'חוקים' },
];

export const DesktopSidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, memberships } = useApp();
  const canManage = permissionsService.canAccessGroupAdmin(currentUser, memberships);
  const items = canManage
    ? [...navItems, { path: routePaths.sigmabitGroupAdmin, icon: '⚙️', label: 'ניהול' }]
    : navItems;

  return (
    <aside className="desktop-sidebar" aria-label="ניווט קבוצת סיגמאביט">
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ fontSize: 28, marginBottom: 6 }}>🏢</div>
        <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-text-primary)' }}>
          סיגמאביט
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 4 }}>
          אזור הקבוצה
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {items.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: active ? 'var(--gradient-button)' : 'rgba(0,200,81,0.06)',
                color: active ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                fontWeight: active ? 800 : 600,
                textAlign: 'right',
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
