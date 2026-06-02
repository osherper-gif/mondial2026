import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { appEnv, isProduction } from '../config/appEnv';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, showBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useApp();

  const pageTitle = title || getTitleForPath(location.pathname);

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

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span style={{ fontSize: '22px' }}>⚽</span>
        <span style={{
          fontWeight: 'var(--font-weight-bold)' as any,
          fontSize: 'var(--font-size-lg)',
          background: 'var(--gradient-green)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.3px',
        }}>MONDIAL 2026</span>
      </div>

      <span style={{
        fontSize: 'var(--font-size-md)',
        fontWeight: 'var(--font-weight-semibold)' as any,
        color: 'var(--color-text-secondary)',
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
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
          border: '2px solid var(--color-green-primary)',
          flexShrink: 0,
          cursor: 'pointer',
        }} onClick={() => navigate('/groups/sigmabit')}>
          {currentUser.photoURL
            ? <img src={currentUser.photoURL} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <div style={{
                width: '100%', height: '100%',
                background: 'var(--gradient-green)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--color-text-inverse)',
                fontWeight: 'var(--font-weight-bold)' as any,
                fontSize: 'var(--font-size-sm)',
              }}>{currentUser.firstName[0]}</div>
          }
        </div>
      )}
    </header>
  );
};

function getTitleForPath(path: string): string {
  const map: Record<string, string> = {
    '/groups': 'קבוצות',
    '/groups/sigmabit': 'סיגמאביט',
    '/groups/sigmabit/admin': 'ניהול קבוצה',
    '/groups/sigmabit/messages': 'הודעות קבוצה',
    '/group-admin': 'ניהול קבוצה',
    '/home': 'בית',
    '/predictions': 'ניחושים',
    '/leaderboard': 'דירוג',
    '/rules': 'חוקים',
    '/admin': 'ניהול קבוצה',
    '/super-admin': 'מנהל-על',
    '/profile-setup': 'פרופיל',
    '/select-group': 'בחירת קבוצה',
  };
  return map[path] || '';
}
