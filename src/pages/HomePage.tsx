import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useApp } from '../app/AppContext';
import { DEFAULT_SIGMABIT_GROUP } from '../services/groupService';
import { leaderboardService } from '../services/leaderboardService';
import { matchService } from '../services/matchService';
import type { LeaderboardEntry, Match } from '../types';

const rankMedals = ['🥇', '🥈', '🥉'];
const rankColors = ['gold', 'silver', 'bronze'] as const;

const formatDate = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleDateString('he-IL', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getTeamLabel = (matchTeam: Match['teamA']) => (
  /^Winner |^Loser |^TBD$/.test(matchTeam.name)
    ? 'זהות הנבחרת תיקבע בהמשך'
    : matchTeam.displayNameHe || matchTeam.name
);

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useApp();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [nextLeaderboard, nextMatches] = await Promise.all([
          leaderboardService.getLeaderboard(DEFAULT_SIGMABIT_GROUP.id),
          matchService.getUpcomingMatches(),
        ]);

        if (!mounted) return;
        setLeaderboard(nextLeaderboard);
        setUpcomingMatches(nextMatches.slice(0, 3));
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadHomeData();
    return () => {
      mounted = false;
    };
  }, []);

  if (!currentUser) return null;

  const myEntry = leaderboard.find((entry) => entry.user.id === currentUser.id);
  const top3 = leaderboard.slice(0, 3);

  const stats = [
    { icon: '🏆', label: 'ניקוד', value: myEntry?.score ?? 0 },
    { icon: '📊', label: 'מקום', value: myEntry ? `#${myEntry.rank}` : '-' },
    { icon: '🎯', label: 'מדויקים', value: myEntry?.exactPredictions ?? 0 },
    { icon: '✅', label: 'נכונים', value: myEntry?.correctWinner ?? 0 },
  ];

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        {currentUser.photoURL && (
          <img src={currentUser.photoURL} alt="" style={{ width: 52, height: 52, borderRadius: '50%', border: '2px solid var(--color-green-primary)', flexShrink: 0 }} />
        )}
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)', color: 'var(--color-text-primary)', lineHeight: 1.2 }}>
            שלום, {currentUser.firstName}!
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 4 }}>
            <span style={{ fontSize: 14 }}>🏢</span>
            <span style={{ color: 'var(--color-green-primary)', fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>{DEFAULT_SIGMABIT_GROUP.name}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
        {stats.map(({ icon, label, value }) => (
          <Card key={label} variant="elevated" style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
            <div style={{ fontSize: 28, marginBottom: 4 }}>{icon}</div>
            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 800, background: 'var(--gradient-green)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {value}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 2 }}>{label}</div>
          </Card>
        ))}
      </div>

      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h2 style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)', color: 'var(--color-text-primary)', marginBottom: 'var(--space-4)' }}>
          🏆 דירוג סיגמאביט
        </h2>
        <Card>
          {loading ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען דירוג...</p>
          ) : top3.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>הדירוג יופיע לאחר חישוב הניקוד הראשון.</p>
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
              <Badge variant={rankColors[index]}>{entry.score} נק'</Badge>
            </div>
          ))}
          <Button variant="ghost" size="sm" fullWidth onClick={() => navigate('/leaderboard')} style={{ marginTop: 'var(--space-3)' }}>
            הצג דירוג מלא
          </Button>
        </Card>
      </div>

      <div style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <h2 style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)', color: 'var(--color-text-primary)' }}>
            ⚽ משחקים לניחוש
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/predictions')}>הכל</Button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {loading ? (
            <Card>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען משחקים...</p>
            </Card>
          ) : upcomingMatches.length === 0 ? (
            <Card style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
              <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-3)' }}>אין משחקים פתוחים כרגע</p>
            </Card>
          ) : upcomingMatches.map((match) => (
            <Card key={match.id} onClick={() => navigate('/predictions')} style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                <Badge variant="success">פתוח לניחוש</Badge>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                  {formatDate(match.kickoffAt || match.dateTime)}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-2) 0' }}>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 32 }}>{match.teamA.flag}</div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', marginTop: 4 }}>{getTeamLabel(match.teamA)}</div>
                </div>
                <div style={{ padding: '0 var(--space-4)', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>
                  נגד
                </div>
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontSize: 32 }}>{match.teamB.flag}</div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', marginTop: 4 }}>{getTeamLabel(match.teamB)}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <Button size="lg" fullWidth onClick={() => navigate('/predictions')} icon="⚽">
          עבור לניחושים
        </Button>
        <Button size="lg" variant="secondary" fullWidth onClick={() => navigate('/leaderboard')} icon="🏆">
          טבלת דירוג
        </Button>
      </div>
    </div>
  );
};
