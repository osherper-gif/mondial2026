import React, { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import type { GroupMembership } from '../domain/group';
import { DEFAULT_SIGMABIT_GROUP, getAvailableGroupById, groupService } from '../services/groupService';

const getMemberName = (membership: GroupMembership) => {
  const fullName = [membership.userFirstName, membership.userLastName].filter(Boolean).join(' ').trim();
  return fullName || membership.userDisplayName || `משתמש ${membership.userId.slice(0, 8)}`;
};

const getMemberEmail = (membership: GroupMembership) => {
  return membership.userEmail || membership.userId.slice(0, 12);
};

interface GroupAdminPageProps {
  groupId?: string;
}

export const GroupAdminPage: React.FC<GroupAdminPageProps> = ({ groupId = DEFAULT_SIGMABIT_GROUP.id }) => {
  const group = getAvailableGroupById(groupId) || DEFAULT_SIGMABIT_GROUP;
  const [memberships, setMemberships] = useState<GroupMembership[]>([]);
  const [busyMembershipId, setBusyMembershipId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const groupMemberships = memberships.filter((membership) => membership.groupId === group.id);
  const activeMembers = groupMemberships.filter((membership) => membership.status === 'ACTIVE');
  const pendingMembers = groupMemberships.filter((membership) => membership.status === 'PENDING');
  const blockedMembers = groupMemberships.filter((membership) => membership.status === 'BLOCKED');
  const activeAdminCount = useMemo(
    () => groupMemberships.filter((membership) => membership.status === 'ACTIVE' && membership.role === 'GROUP_ADMIN').length,
    [groupMemberships],
  );

  const loadMemberships = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const nextMemberships = await groupService.listMembershipsByGroup(group.id);
      setMemberships(nextMemberships);
    } catch {
      setNotice('לא ניתן לטעון את רשימת החברים כרגע.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMemberships();
  }, [group.id]);

  const updateMembership = async (membership: GroupMembership, patch: Partial<GroupMembership>, successMessage: string) => {
    const nextMembership = { ...membership, ...patch };

    if (
      membership.status === 'ACTIVE'
      && membership.role === 'GROUP_ADMIN'
      && (nextMembership.status !== 'ACTIVE' || nextMembership.role !== 'GROUP_ADMIN')
      && activeAdminCount <= 1
    ) {
      setNotice('אי אפשר להסיר או להוריד הרשאה מהאדמין האחרון של הקבוצה.');
      return;
    }

    setBusyMembershipId(membership.id);
    setNotice(null);

    try {
      await groupService.updateMembership(nextMembership);
      setMemberships((current) => current.map((item) => item.id === membership.id ? nextMembership : item));
      setNotice(successMessage);
    } catch {
      setNotice('הפעולה לא הושלמה. ייתכן שאין הרשאה מתאימה או שהחיבור אינו זמין.');
    } finally {
      setBusyMembershipId(null);
    }
  };

  const renderMembershipCard = (membership: GroupMembership) => {
    const busy = busyMembershipId === membership.id;
    const isAdmin = membership.role === 'GROUP_ADMIN';

    return (
      <Card key={membership.id} style={{ border: membership.status === 'PENDING' ? '1px solid rgba(255,170,0,0.3)' : undefined }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>{getMemberName(membership)}</p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 2 }}>{getMemberEmail(membership)}</p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 2 }}>
              הצטרף: {new Date(membership.joinedAt).toLocaleDateString('he-IL')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Badge variant={membership.status === 'ACTIVE' ? 'success' : membership.status === 'PENDING' ? 'warning' : 'error'}>
              {membership.status}
            </Badge>
            <Badge variant={isAdmin ? 'warning' : 'muted'}>{membership.role}</Badge>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 'var(--space-2)',
          marginTop: 'var(--space-4)',
        }}>
          {membership.status === 'PENDING' && (
            <Button size="sm" loading={busy} onClick={() => updateMembership(membership, { status: 'ACTIVE', approvedBy: 'group-admin' }, 'המשתמש אושר.')}>
              אשר הצטרפות
            </Button>
          )}
          {membership.status !== 'BLOCKED' && (
            <Button size="sm" variant="danger" loading={busy} onClick={() => updateMembership(membership, { status: 'BLOCKED' }, 'המשתמש נחסם מהקבוצה.')}>
              חסום משתמש
            </Button>
          )}
          {membership.status !== 'PENDING' && (
            <Button size="sm" variant="secondary" loading={busy} onClick={() => updateMembership(membership, { status: 'PENDING' }, 'המשתמש הוחזר למצב המתנה.')}>
              הסר משתמש
            </Button>
          )}
          {membership.status === 'ACTIVE' && !isAdmin && (
            <Button size="sm" variant="secondary" loading={busy} onClick={() => updateMembership(membership, { role: 'GROUP_ADMIN' }, 'המשתמש הוגדר כמנהל קבוצה.')}>
              הפוך לאדמין קבוצה
            </Button>
          )}
          {membership.status === 'ACTIVE' && isAdmin && (
            <Button size="sm" variant="secondary" loading={busy} onClick={() => updateMembership(membership, { role: 'USER' }, 'הרשאת הניהול הוסרה.')}>
              הורד למשתמש רגיל
            </Button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>
          ניהול קבוצת {group.name}
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
          רק Super Admin או Group Admin של קבוצה זו יכולים לנהל אותה.
        </p>
      </div>

      {notice && (
        <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(79,195,247,0.08)' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{notice}</p>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
        <Card style={{ textAlign: 'center', padding: 'var(--space-3)' }}>
          <strong style={{ color: 'var(--color-green-primary)', fontSize: 'var(--font-size-xl)' }}>{activeMembers.length}</strong>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>חברים פעילים</p>
        </Card>
        <Card style={{ textAlign: 'center', padding: 'var(--space-3)' }}>
          <strong style={{ color: 'var(--color-warning)', fontSize: 'var(--font-size-xl)' }}>{pendingMembers.length}</strong>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>בקשות ממתינות</p>
        </Card>
        <Card style={{ textAlign: 'center', padding: 'var(--space-3)' }}>
          <strong style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-xl)' }}>{activeAdminCount}</strong>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>אדמינים פעילים</p>
        </Card>
      </div>

      {loading ? (
        <Card>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען חברים...</p>
        </Card>
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
          <section>
            <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-3)' }}>
              בקשות ממתינות
            </h2>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {pendingMembers.length ? pendingMembers.map(renderMembershipCard) : (
                <Card><p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>אין בקשות ממתינות.</p></Card>
              )}
            </div>
          </section>

          <section>
            <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-3)' }}>
              חברים פעילים
            </h2>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {activeMembers.length ? activeMembers.map(renderMembershipCard) : (
                <Card><p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>אין חברים פעילים להצגה.</p></Card>
              )}
            </div>
          </section>

          {blockedMembers.length > 0 && (
            <section>
              <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-3)' }}>
                משתמשים חסומים
              </h2>
              <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
                {blockedMembers.map(renderMembershipCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
