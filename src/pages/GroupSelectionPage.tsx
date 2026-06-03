import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import type { GroupMembership, ManagedGroup } from '../domain/group';
import { routePaths } from '../routes/routePaths';
import { AVAILABLE_GROUPS, groupService } from '../services/groupService';
import { permissionsService } from '../services/permissionsService';

const GROUP_ROUTES: Record<string, string> = {
  sigmabit: routePaths.sigmabitGroup,
  'gnivei-hadaat': routePaths.gniveiHadaatGroup,
};

const getJoinStatusLabel = (
  activeMembership?: GroupMembership,
  pendingMembership?: GroupMembership,
  requestSent?: boolean,
  isSuperAdmin?: boolean,
) => {
  if (isSuperAdmin || activeMembership) return 'פעיל';
  if (pendingMembership || requestSent) return 'ממתין לאישור';
  return 'לא הצטרפתי';
};

export const GroupSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    memberships,
    refreshMemberships,
    setCurrentUser,
  } = useApp();
  const [groups, setGroups] = useState<ManagedGroup[]>(AVAILABLE_GROUPS.map((group) => ({ ...group })));
  const [joiningGroupId, setJoiningGroupId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sentRequests, setSentRequests] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    groupService.listGroups()
      .then((nextGroups) => {
        if (mounted) setGroups(nextGroups);
      })
      .catch(() => {
        if (mounted) setGroups(AVAILABLE_GROUPS.map((group) => ({ ...group })));
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleJoinGroup = async (group: ManagedGroup) => {
    if (!currentUser) {
      setError('לא נמצא משתמש מחובר.');
      return;
    }

    const groupRoute = GROUP_ROUTES[group.id] || routePaths.groups;
    if (permissionsService.canAccessSuperAdmin(currentUser)) {
      navigate(groupRoute);
      return;
    }

    setJoiningGroupId(group.id);
    setError(null);

    const uid = currentUser.uid ?? currentUser.id;
    const now = new Date().toISOString();
    const membership: GroupMembership = {
      id: `${group.id}_${uid}`,
      groupId: group.id,
      userId: uid,
      role: 'USER',
      status: 'PENDING',
      joinedAt: now,
      approvedBy: 'system-request',
    };

    try {
      await groupService.ensureGroup(group);
      await groupService.createOrUpdateMembership(membership);
      await refreshMemberships();
      setCurrentUser({
        ...currentUser,
        groupId: group.id,
        approved: false,
      });
      setSentRequests((current) => ({ ...current, [group.id]: true }));
    } catch {
      setError('לא ניתן לשלוח את בקשת ההצטרפות כרגע. נסה שוב מאוחר יותר.');
    } finally {
      setJoiningGroupId(null);
    }
  };

  const renderGroupCard = (group: ManagedGroup) => {
    const isSuperAdmin = permissionsService.canAccessSuperAdmin(currentUser);
    const activeMembership = memberships.find((membership) => (
      membership.groupId === group.id && membership.status === 'ACTIVE'
    ));
    const pendingMembership = memberships.find((membership) => (
      membership.groupId === group.id && membership.status === 'PENDING'
    ));
    const requestSent = sentRequests[group.id];
    const canEnterGroup = Boolean(isSuperAdmin || activeMembership);
    const showPendingState = !isSuperAdmin && Boolean(pendingMembership || requestSent);
    const statusLabel = getJoinStatusLabel(activeMembership, pendingMembership, requestSent, isSuperAdmin);
    const groupRoute = GROUP_ROUTES[group.id] || routePaths.groups;
    const buttonLabel = canEnterGroup
      ? 'כניסה לקבוצה'
      : showPendingState
        ? 'ממתין לאישור'
        : 'הצטרפות';

    return (
      <Card key={group.id} variant="elevated" style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          marginBottom: 'var(--space-4)',
        }}>
          <div>
            <h2 style={{ color: 'var(--color-green-primary)', fontWeight: 800, fontSize: 'var(--font-size-xl)' }}>
              {group.name}
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', lineHeight: 1.6, marginTop: 'var(--space-2)' }}>
              {group.description}
            </p>
          </div>
          <span style={{
            color: canEnterGroup ? 'var(--color-green-primary)' : showPendingState ? 'var(--color-warning)' : 'var(--color-text-muted)',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-full)',
            padding: '6px 12px',
            fontWeight: 700,
            fontSize: 'var(--font-size-xs)',
          }}>
            סטטוס שלי: {statusLabel}
          </span>
        </div>

        <div style={{ display: 'grid', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            מספר משתתפים: מוצג לאחר אישור ההצטרפות.
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            ההצטרפות כפופה לאישור מנהל הקבוצה.
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            לאחר האישור ניתן יהיה לנחש, לצפות בדירוג ולהשתתף בהודעות הקבוצה.
          </p>
        </div>

        {showPendingState && (
          <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(255,170,0,0.08)' }}>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
              בקשתך להצטרף לקבוצת {group.name} נשלחה לאישור מנהל הקבוצה.
            </p>
          </Card>
        )}

        <Button
          type="button"
          fullWidth
          size="lg"
          loading={joiningGroupId === group.id}
          disabled={showPendingState}
          onClick={canEnterGroup ? () => navigate(groupRoute) : () => handleJoinGroup(group)}
        >
          {buttonLabel}
        </Button>
      </Card>
    );
  };

  return (
    <div className="page-wrapper animate-fade-in groups-hub-page">
      <div style={{ width: '100%', maxWidth: 920, margin: '0 auto' }}>
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)' }}>
            ריכוז קבוצות
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.7 }}>
            כאן יופיעו קבוצות הניחושים הזמינות עבורך.
          </p>
        </div>

        {error && (
          <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(255,0,0,0.08)' }}>
            <p style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)' }}>{error}</p>
          </Card>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
          {groups.map(renderGroupCard)}
        </div>

        <Card style={{ marginTop: 'var(--space-5)' }}>
          <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-3)', color: 'var(--color-text-primary)' }}>
            חוקים כלליים
          </h2>
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            {[
              'המשחק מיועד לניחושים חברתיים בלבד.',
              'אין שימוש בכסף ואין סליקה.',
              'אין פרסים כספיים או התחייבות לתמורה.',
              'ההשתתפות היא לצורכי כיף קבוצתי בלבד.',
            ].map((item) => (
              <p key={item} style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                {item}
              </p>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
