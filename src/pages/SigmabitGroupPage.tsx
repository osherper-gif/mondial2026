import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { routePaths } from '../routes/routePaths';
import { DEFAULT_SIGMABIT_GROUP, getAvailableGroupById } from '../services/groupService';
import { leaderboardService } from '../services/leaderboardService';
import { matchService } from '../services/matchService';
import { permissionsService } from '../services/permissionsService';
import type { LeaderboardEntry } from '../types';

const rankMedals = ['🥇', '🥈', '🥉'];

interface SigmabitGroupPageProps {
  groupId?: string;
}

const GROUP_ROUTES: Record<string, { messages: string; admin: string; predictions: string; leaderboard: string; rules: string }> = {
  sigmabit: {
    messages: routePaths.sigmabitGroupMessages,
    admin: routePaths.sigmabitGroupAdmin,
    predictions: routePaths.sigmabitGroupPredictions,
    leaderboard: routePaths.sigmabitGroupLeaderboard,
    rules: routePaths.sigmabitGroupRules,
  },
  'gnivei-hadaat': {
    messages: routePaths.gniveiHadaatGroupMessages,
    admin: routePaths.gniveiHadaatGroupAdmin,
    predictions: routePaths.gniveiHadaatGroupPredictions,
    leaderboard: routePaths.gniveiHadaatGroupLeaderboard,
    rules: routePaths.gniveiHadaatGroupRules,
  },
};

export const SigmabitGroupPage: React.FC<SigmabitGroupPageProps> = ({ groupId = DEFAULT_SIGMABIT_GROUP.id }) => {
  const navigate = useNavigate();
  const { currentUser, memberships } = useApp();
  const group = getAvailableGroupById(groupId) || DEFAULT_SIGMABIT_GROUP;
  const groupRoutes = GROUP_ROUTES[group.id] || GROUP_ROUTES.sigmabit;
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [openMatchesCount, setOpenMatchesCount] = useState(0);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);

  useEffect(() => {
    let active = true;

    const loadGroupData = async () => {
      setLoadingLeaderboard(true);
      try {
        const [entries, upcomingMatches] = await Promise.all([
          leaderboardService.getLeaderboard(group.id),
          matchService.getUpcomingMatches(),
        ]);

        if (!active) return;
        setLeaderboard(entries);
        setOpenMatchesCount(upcomingMatches.length);
      } finally {
        if (active) setLoadingLeaderboard(false);
      }
    };

    void loadGroupData();
    return () => { active = false; };
  }, [group.id]);

  if (!currentUser) return null;

  const myEntry = leaderboard.find((entry) => entry.user.id === currentUser.id);
  const top3 = leaderboard.slice(0, 3);
  const isSuperAdmin = permissionsService.canAccessSuperAdmin(currentUser);
  const isActiveMemberInGroup = memberships.some((membership) => (
    membership.groupId === group.id && membership.status === 'ACTIVE'
  ));
  const canManageGroup = permissionsService.canManageGroup(
    currentUser,
    { id: group.id, adminId: '', memberIds: [], name: group.name },
    memberships,
  );

  if (!isSuperAdmin && !isActiveMemberInGroup) {
    return (
      <div className="page-wrapper animate-fade-in">
        <Card>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>
            {group.name}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
            רק חברים פעילים בקבוצה יכולים לצפות בתוכן הקבוצה.
          </p>
          <Button variant="secondary" size="sm" onClick={() => navigate(routePaths.groups)} style={{ marginTop: 'var(--space-4)' }}>
            חזרה לריכוז קבוצות
          </Button>
        </Card>
      </div>
    );
  }

  const quickActions = [
    { label: 'ניחושים', icon: '⚽', path: groupRoutes.predictions },
    { label: 'דירוג', icon: '🏆', path: groupRoutes.leaderboard },
    { label: 'הודעות', icon: '💬', path: groupRoutes.messages },
    { label: 'חוקים', icon: '📋', path: groupRoutes.rules },
  ];

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontSize: 38 }}>🏢</span>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', color: 'var(--color-text-primary)' }}>
              {group.name}
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
              {group.description}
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
            <Button variant="secondary" size="sm" onClick={() => navigate(groupRoutes.admin)}>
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
            {myEntry?.score ?? 0}
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>הניקוד שלי</div>
        </Card>
        <Card variant="elevated" style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>📊</div>
          <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, color: 'var(--color-green-primary)' }}>
            {myEntry ? `#${myEntry.rank}` : '-'}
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
            דירוג {group.name} top 3
          </h2>
          <Card>
            {loadingLeaderboard ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען דירוג...</p>
            ) : top3.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
                הדירוג יופיע אחרי שמנהל המערכת יזין תוצאות משחקים.
              </p>
            ) : top3.map((entry, index) => (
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
            <Button variant="ghost" size="sm" fullWidth onClick={() => navigate(groupRoutes.leaderboard)} style={{ marginTop: 'var(--space-3)' }}>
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
            <Button variant="secondary" size="sm" fullWidth onClick={() => navigate(groupRoutes.messages)}>
              מעבר להודעות
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
};
