import React, { useMemo, useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { MOCK_GROUP, MOCK_LEADERBOARD, MOCK_USERS } from '../mock/data';
import type { User } from '../types';

const isGroupAdminRole = (role: User['role']) => role === 'group_admin' || role === 'super_admin';

const getUserStatus = (user: User) => user.approved ? 'ACTIVE' : 'PENDING';

export const GroupAdminPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [tab, setTab] = useState<'members' | 'leaderboard'>('members');
  const [notice, setNotice] = useState<string | null>(null);

  const pendingUsers = users.filter((user) => !user.approved);
  const approvedUsers = users.filter((user) => user.approved);
  const adminCount = useMemo(
    () => users.filter((user) => user.approved && isGroupAdminRole(user.role)).length,
    [users],
  );

  const runMockAction = async (id: string, action: () => void) => {
    setBusyUserId(id);
    setNotice(null);
    await new Promise((resolve) => setTimeout(resolve, 500));
    action();
    setBusyUserId(null);
  };

  const handleApprove = (id: string) => {
    void runMockAction(id, () => {
      setUsers((prev) => prev.map((user) => user.id === id ? { ...user, approved: true } : user));
    });
  };

  const handleRemove = (user: User) => {
    if (user.approved && isGroupAdminRole(user.role) && adminCount <= 1) {
      setNotice('אי אפשר להסיר את האדמין האחרון של הקבוצה.');
      return;
    }

    void runMockAction(user.id, () => {
      setUsers((prev) => prev.filter((item) => item.id !== user.id));
      setNotice('המשתמש הוסר מרשימת הדמו.');
    });
  };

  const handlePromote = (id: string) => {
    void runMockAction(id, () => {
      setUsers((prev) => prev.map((user) => user.id === id ? { ...user, role: 'group_admin' } : user));
      setNotice('המשתמש הוגדר כ-GROUP_ADMIN בדמו.');
    });
  };

  const handleDemote = (user: User) => {
    if (isGroupAdminRole(user.role) && adminCount <= 1) {
      setNotice('אי אפשר להוריד הרשאה מהאדמין האחרון של הקבוצה.');
      return;
    }

    void runMockAction(user.id, () => {
      setUsers((prev) => prev.map((item) => item.id === user.id ? { ...item, role: 'user' } : item));
      setNotice('המשתמש הורד לתפקיד USER בדמו.');
    });
  };

  const exportCSV = () => {
    const rows = [
      ['מקום', 'שם', 'ניקוד', 'מדויקים', 'נכונים'],
      ...MOCK_LEADERBOARD.map((entry, index) => [
        index + 1,
        `${entry.user.firstName} ${entry.user.lastName}`,
        entry.score,
        entry.exactPredictions,
        entry.correctWinner,
      ]),
    ];
    const csv = rows.map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sigmabit-leaderboard.csv';
    link.click();
  };

  const renderMemberCard = (user: User) => {
    const status = getUserStatus(user);
    const isAdmin = isGroupAdminRole(user.role);
    const busy = busyUserId === user.id;

    return (
      <Card key={user.id} style={{ border: status === 'PENDING' ? '1px solid rgba(255,170,0,0.3)' : undefined }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
          <img
            src={user.photoURL}
            alt=""
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              border: '2px solid var(--color-border)',
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{user.firstName} {user.lastName}</p>
            <p style={{
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-text-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>{user.email}</p>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 2 }}>📱 {user.phone}</p>
            <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)', flexWrap: 'wrap' }}>
              <Badge variant={status === 'ACTIVE' ? 'success' : 'warning'}>{status}</Badge>
              <Badge variant={isAdmin ? 'warning' : 'muted'}>{isAdmin ? 'GROUP_ADMIN' : 'USER'}</Badge>
              <Badge variant="info">{user.score} נק'</Badge>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          {status === 'PENDING' && (
            <Button size="sm" onClick={() => handleApprove(user.id)} loading={busy}>
              אישור משתמש
            </Button>
          )}
          <Button size="sm" variant="danger" onClick={() => handleRemove(user)} loading={busy}>
            הסרת משתמש
          </Button>
          {!isAdmin ? (
            <Button size="sm" variant="secondary" onClick={() => handlePromote(user.id)} loading={busy}>
              הפוך ל-GROUP_ADMIN
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => handleDemote(user)} loading={busy}>
              הורד ל-USER
            </Button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
        <span style={{ fontSize: 32 }}>⚙️</span>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)' }}>ניהול קבוצת {MOCK_GROUP.name}</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            רק Super Admin או Group Admin יכולים לנהל קבוצה זו
          </p>
        </div>
      </div>

      <Card style={{ marginBottom: 'var(--space-5)', background: 'rgba(255,170,0,0.08)' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
          פעולות הניהול בשלב זה הן Mock UI בלבד. חיבור ניהול הרשאות אמיתי ל-Firestore יתבצע בשלב נפרד.
        </p>
        <p style={{ color: 'var(--color-warning)', fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-2)' }}>
          אי אפשר להסיר או להוריד הרשאה מהאדמין האחרון של הקבוצה.
        </p>
      </Card>

      {notice && (
        <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(79,195,247,0.08)' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{notice}</p>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'var(--space-3)', margin: 'var(--space-5) 0' }}>
        {[
          { icon: '👥', val: approvedUsers.length, label: 'חברים' },
          { icon: '⏳', val: pendingUsers.length, label: 'ממתינים', alert: pendingUsers.length > 0 },
          { icon: '⚙️', val: adminCount, label: 'אדמינים' },
        ].map(({ icon, val, label, alert }) => (
          <Card key={label} style={{ textAlign: 'center', padding: 'var(--space-3)' }}>
            <span style={{ fontSize: 22 }}>{icon}</span>
            <div style={{
              fontWeight: 800,
              fontSize: 'var(--font-size-xl)',
              color: alert ? 'var(--color-warning)' : 'var(--color-text-primary)',
              marginTop: 4,
            }}>{val}</div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>{label}</div>
          </Card>
        ))}
      </div>

      <div style={{
        display: 'flex',
        gap: 'var(--space-2)',
        marginBottom: 'var(--space-5)',
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-1)',
      }}>
        {([
          ['members', 'חברים'],
          ['leaderboard', 'דירוג'],
        ] as const).map(([val, label]) => (
          <button key={val} onClick={() => setTab(val)} style={{
            flex: 1,
            padding: '10px',
            borderRadius: 'var(--radius-md)',
            background: tab === val ? 'var(--gradient-button)' : 'transparent',
            color: tab === val ? 'var(--color-text-inverse)' : 'var(--color-text-muted)',
            fontWeight: tab === val ? 700 : 500,
            fontSize: 'var(--font-size-sm)',
            border: 'none',
            cursor: 'pointer',
          }}>{label}</button>
        ))}
      </div>

      {tab === 'members' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {users.map(renderMemberCard)}
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <h2 style={{ fontWeight: 700, color: 'var(--color-text-primary)', fontSize: 'var(--font-size-md)' }}>דירוג קבוצה</h2>
            <Button size="sm" variant="secondary" onClick={exportCSV} icon="📥">ייצא CSV</Button>
          </div>
          <Card style={{ overflow: 'hidden', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--font-size-sm)', direction: 'rtl' }}>
              <thead>
                <tr style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                  {['מקום', 'שם', 'ניקוד', 'מדויקים', 'נכונים'].map((heading) => (
                    <th key={heading} style={{
                      padding: '12px 8px',
                      textAlign: 'center',
                      fontWeight: 700,
                      color: 'var(--color-text-muted)',
                      fontSize: 'var(--font-size-xs)',
                    }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_LEADERBOARD.map((entry, index) => (
                  <tr key={entry.user.id} style={{
                    borderBottom: '1px solid var(--color-border)',
                    background: index % 2 === 0 ? 'transparent' : 'rgba(0,200,81,0.02)',
                  }}>
                    <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 700 }}>
                      {index < 3 ? ['🥇', '🥈', '🥉'][index] : `#${index + 1}`}
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', color: 'var(--color-text-primary)', fontWeight: 600 }}>
                      {entry.user.firstName} {entry.user.lastName}
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 800, color: 'var(--color-green-primary)' }}>
                      {entry.score}
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                      {entry.exactPredictions}
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                      {entry.correctWinner}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
};
