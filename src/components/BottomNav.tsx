import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { getCurrentGroupIdFromPath, getGroupLabel, getGroupRoutes } from '../routes/groupRouteUtils';
import { permissionsService } from '../services/permissionsService';

interface NavItem {
  path: string;
  icon: string;
  label: string;
  adminOnly?: boolean;
}

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, memberships } = useApp();
  const groupId = getCurrentGroupIdFromPath(location.pathname);
  const groupName = getGroupLabel(groupId);
  const groupRoutes = getGroupRoutes(groupId);

  const navItems: NavItem[] = [
    { path: groupRoutes.overview, icon: '🏢', label: 'קבוצה' },
    { path: groupRoutes.predictions, icon: '⚽', label: 'ניחושים' },
    { path: groupRoutes.leaderboard, icon: '🏆', label: 'דירוג' },
    { path: groupRoutes.messages, icon: '💬', label: 'הודעות' },
    { path: groupRoutes.admin, icon: '⚙️', label: 'ניהול', adminOnly: true },
  ];

  const canManage = permissionsService.canManageGroup(
    currentUser,
    { id: groupId, adminId: '', memberIds: [], name: groupName },
    memberships,
  );
  const items = navItems.filter((item) => !item.adminOnly || canManage);

  return (
    <nav className="bottom-nav" aria-label={`ניווט קבוצת ${groupName}`} style={{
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
