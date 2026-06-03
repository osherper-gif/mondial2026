import React, { useEffect, useState } from 'react';
import { useApp } from '../app/AppContext';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { DEFAULT_SIGMABIT_GROUP, getAvailableGroupById } from '../services/groupService';
import { leaderboardService } from '../services/leaderboardService';
import { permissionsService } from '../services/permissionsService';
import type { LeaderboardEntry } from '../types';

const rankMedals = ['🥇', '🥈', '🥉'];

interface LeaderboardPageProps {
  groupId?: string;
}

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ groupId = DEFAULT_SIGMABIT_GROUP.id }) => {
  const { currentUser, memberships } = useApp();
  const group = getAvailableGroupById(groupId) || DEFAULT_SIGMABIT_GROUP;
  const [tab, setTab] = useState<'group' | 'stats'>('group');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadLeaderboard = async () => {
      setLoading(true);
      setNotice(null);
      try {
        const nextEntries = await leaderboardService.getLeaderboard(group.id);
        if (!active) return;
        setEntries(nextEntries);
        if (nextEntries.length === 0) {
          setNotice('הדירוג יופיע אחרי שמנהל המערכת יזין תוצאות משחקים.');
        }
      } catch {
        if (active) setNotice('לא ניתן לטעון את הדירוג כרגע.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadLeaderboard();
    return () => { active = false; };
  }, [group.id]);

  const groupPoints = entries.reduce((sum, entry) => sum + entry.score, 0);
  const leaderName = entries[0] ? `${entries[0].user.firstName} ${entries[0].user.lastName}`.trim() : '-';
  const canViewGroupContent = permissionsService.canAccessSuperAdmin(currentUser)
    || memberships.some((membership) => membership.groupId === group.id && membership.status === 'ACTIVE');

  return (
    <div className="page-wrapper animate-fade-in">
      <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 4 }}>טבלת דירוג</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-5)', fontSize: 'var(--font-size-sm)' }}>
        קבוצת {group.name} · {entries.length} משתתפים בדירוג
      </p>

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-1)' }}>
        {[
          ['group', 'דירוג קבוצה'],
          ['stats', 'סטטיסטיקות'],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value as 'group' | 'stats')}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: 'var(--radius-md)',
              background: tab === value ? 'var(--gradient-button)' : 'transparent',
              color: tab === value ? 'var(--color-text-inverse)' : 'var(--color-text-muted)',
              fontWeight: tab === value ? 700 : 500,
              fontSize: 'var(--font-size-sm)',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {!canViewGroupContent ? (
        <Card>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            רק חברים פעילים בקבוצת {group.name} יכולים לצפות בדירוג הקבוצה.
          </p>
        </Card>
      ) : loading ? (
        <Card>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען דירוג...</p>
        </Card>
      ) : notice ? (
        <Card>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>{notice}</p>
        </Card>
      ) : tab === 'group' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {entries.map((entry, index) => {
            const isMe = entry.user.id === currentUser?.id;
            return (
              <Card key={entry.user.id} style={{
                background: isMe ? 'rgba(0,200,81,0.08)' : 'var(--color-surface-card)',
                border: isMe ? '1.5px solid var(--color-green-primary)' : '1px solid var(--color-border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{ width: 40, textAlign: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: 26 }}>{rankMedals[index] || `#${entry.rank}`}</span>
                  </div>

                  <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '2px solid var(--color-border)' }}>
                    {entry.user.photoURL ? (
                      <img src={entry.user.photoURL} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: 'var(--gradient-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-inverse)', fontWeight: 700 }}>
                        {entry.user.firstName[0] || '?'}
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span style={{ fontWeight: 700, fontSize: 'var(--font-size-md)', color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {entry.user.firstName} {entry.user.lastName}
                      </span>
                      {isMe && <Badge variant="success">אני</Badge>}
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 3, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                        🎯 {entry.exactPredictions} פגיעות מדויקות
                      </span>
                      <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                        ✅ {entry.correctWinner} פגיעות מנצחת
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', flexShrink: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)', color: 'var(--color-text-primary)' }}>
                      {entry.score}
                    </div>
                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>נק'</div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Card>
            <h3 style={{ fontWeight: 700, color: 'var(--color-green-primary)', marginBottom: 'var(--space-4)' }}>סטטיסטיקות קבוצה</h3>
            {[
              { label: 'משתתפים בדירוג', value: entries.length, icon: '👥' },
              { label: 'המנחש המוביל', value: leaderName, icon: '🏆' },
              { label: 'סה"כ נקודות קבוצה', value: groupPoints, icon: '⭐' },
              { label: 'פגיעות מדויקות', value: entries.reduce((sum, entry) => sum + entry.exactPredictions, 0), icon: '🎯' },
            ].map(({ label, value, icon }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) 0', borderBottom: '1px solid var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span>{icon}</span>{label}
                </span>
                <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{value}</span>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};
