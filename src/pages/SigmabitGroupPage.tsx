import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { MOCK_LEADERBOARD, MOCK_MATCHES } from '../mock/data';
import { routePaths } from '../routes/routePaths';
import { DEFAULT_SIGMABIT_GROUP } from '../services/groupService';
import { permissionsService } from '../services/permissionsService';

export const SigmabitGroupPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, memberships } = useApp();

  if (!currentUser) return null;

  const userRank = MOCK_LEADERBOARD.findIndex((entry) => entry.user.id === currentUser.id) + 1;
  const top3 = MOCK_LEADERBOARD.slice(0, 3);
  const openMatchesCount = MOCK_MATCHES.filter((match) => match.status === 'open').length;
  const canManageGroup = permissionsService.canManageGroup(currentUser, { id: DEFAULT_SIGMABIT_GROUP.id, adminId: '', memberIds: [], name: DEFAULT_SIGMABIT_GROUP.name }, memberships);
  const rankMedals = ['🥇', '🥈', '🥉'];

  const quickActions = [
    { label: 'ניחושים', icon: '⚽', path: routePaths.predictions },
    { label: 'דירוג', icon: '🏆', path: routePaths.leaderboard },
    { label: 'הודעות', icon: '💬', path: routePaths.sigmabitGroupMessages },
    { label: 'חוקים', icon: '📋', path: routePaths.rules },
  ];

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontSize: 38 }}>🏢</span>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', color: 'var(--color-text-primary)' }}>
              {DEFAULT_SIGMABIT_GROUP.name}
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
              {DEFAULT_SIGMABIT_GROUP.description}
            </p>
          </div>
        </div>

        <div className="group-action-grid">
          {quickActions.map((action) => (
            <Button key={action.path} variant="secondary" size="sm" onClick={() => navigate(action.path)}>
              <span style={{ display: 'block', fontSize: 18 }}>{action.icon}</span>
              {action.label}
            </Button>
          ))}
          {canManageGroup && (
            <Button variant="secondary" size="sm" onClick={() => navigate(routePaths.sigmabitGroupAdmin)}>
              <span style={{ display: 'block', fontSize: 18 }}>⚙️</span>
              ניהול
            </Button>
          )}
        </div>
      </div>

      <div className="group-dashboard-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <Card variant="elevated" style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>🏆</div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-green-primary)' }}>
            {currentUser.score}
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>הניקוד שלי</div>
        </Card>
        <Card variant="elevated" style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>📊</div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-green-primary)' }}>
            {userRank > 0 ? `#${userRank}` : '-'}
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>המקום שלי</div>
        </Card>
        <Card variant="elevated" style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>🎯</div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-green-primary)' }}>
            {openMatchesCount}
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>משחקים פתוחים</div>
        </Card>
        <Card variant="elevated" style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>💬</div>
          <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: 800, color: 'var(--color-green-primary)' }}>
            פעיל
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>הודעות קבוצה</div>
        </Card>
      </div>

      <div className="desktop-content-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <section>
          <h2 style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)', color: 'var(--color-text-primary)', marginBottom: 'var(--space-4)' }}>
            דירוג סיגמאביט top 3
          </h2>
          <Card>
            {top3.map((entry, index) => (
              <div key={entry.user.id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                padding: 'var(--space-3) 0',
                borderBottom: index < top3.length - 1 ? '1px solid var(--color-border)' : 'none',
              }}>
                <span style={{ fontSize: 22, width: 28, textAlign: 'center' }}>{rankMedals[index]}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                    {entry.user.firstName} {entry.user.lastName}
                  </div>
                  <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 2 }}>
                    מקום #{entry.rank}
                  </div>
                </div>
                <Badge variant={index === 0 ? 'gold' : index === 1 ? 'silver' : 'bronze'}>
                  {entry.score} נקודות
                </Badge>
              </div>
            ))}
            <Button variant="ghost" size="sm" fullWidth onClick={() => navigate(routePaths.leaderboard)} style={{ marginTop: 'var(--space-3)' }}>
              הצג דירוג מלא
            </Button>
          </Card>
        </section>

        <aside>
          <Card style={{ marginBottom: 'var(--space-6)' }}>
            <h2 style={{ fontWeight: 700, fontSize: 'var(--font-size-md)', color: 'var(--color-text-primary)', marginBottom: 'var(--space-2)' }}>
              הודעות קבוצה
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6, marginBottom: 'var(--space-3)' }}>
              חברי קבוצה פעילים יכולים לפרסם הודעות פנימיות ולראות עדכונים של הקבוצה.
            </p>
            <Button variant="secondary" size="sm" fullWidth onClick={() => navigate(routePaths.sigmabitGroupMessages)}>
              מעבר להודעות
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
};
