import React, { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import type { GroupMembership } from '../domain/group';
import { DEFAULT_SIGMABIT_GROUP, groupService } from '../services/groupService';

const getMemberName = (membership: GroupMembership) => {
  return `משתמש ${membership.userId.slice(0, 8)}`;
};

const getMemberEmail = (membership: GroupMembership) => {
  return membership.userId;
};

export const GroupAdminPage: React.FC = () => {
  const [memberships, setMemberships] = useState<GroupMembership[]>([]);
  const [busyMembershipId, setBusyMembershipId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const activeMembers = memberships.filter((membership) => membership.status === 'ACTIVE');
  const pendingMembers = memberships.filter((membership) => membership.status === 'PENDING');
  const blockedMembers = memberships.filter((membership) => membership.status === 'BLOCKED');
  const activeAdminCount = useMemo(
    () => memberships.filter((membership) => membership.status === 'ACTIVE' && membership.role === 'GROUP_ADMIN').length,
    [memberships],
  );

  const loadMemberships = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const nextMemberships = await groupService.listMembershipsByGroup(DEFAULT_SIGMABIT_GROUP.id);
      setMemberships(nextMemberships);
    } catch {
      setNotice('׳׳ ׳ ׳™׳×׳ ׳׳˜׳¢׳•׳ ׳׳× ׳¨׳©׳™׳׳× ׳”׳—׳‘׳¨׳™׳ ׳›׳¨׳’׳¢.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMemberships();
  }, []);

  const updateMembership = async (membership: GroupMembership, patch: Partial<GroupMembership>, successMessage: string) => {
    const nextMembership = { ...membership, ...patch };

    if (
      membership.status === 'ACTIVE'
      && membership.role === 'GROUP_ADMIN'
      && (nextMembership.status !== 'ACTIVE' || nextMembership.role !== 'GROUP_ADMIN')
      && activeAdminCount <= 1
    ) {
      setNotice('׳׳™ ׳׳₪׳©׳¨ ׳׳”׳¡׳™׳¨ ׳׳• ׳׳”׳•׳¨׳™׳“ ׳”׳¨׳©׳׳” ׳׳”׳׳“׳׳™׳ ׳”׳׳—׳¨׳•׳ ׳©׳ ׳”׳§׳‘׳•׳¦׳”.');
      return;
    }

    setBusyMembershipId(membership.id);
    setNotice(null);

    try {
      await groupService.updateMembership(nextMembership);
      setMemberships((current) => current.map((item) => item.id === membership.id ? nextMembership : item));
      setNotice(successMessage);
    } catch {
      setNotice('׳”׳₪׳¢׳•׳׳” ׳׳ ׳”׳•׳©׳׳׳”. ׳™׳™׳×׳›׳ ׳©׳׳™׳ ׳”׳¨׳©׳׳” ׳׳×׳׳™׳׳” ׳׳• ׳©׳”׳—׳™׳‘׳•׳¨ ׳׳™׳ ׳• ׳–׳׳™׳.');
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
              ׳”׳¦׳˜׳¨׳£: {new Date(membership.joinedAt).toLocaleDateString('he-IL')}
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
            <Button size="sm" loading={busy} onClick={() => updateMembership(membership, { status: 'ACTIVE', approvedBy: 'group-admin' }, '׳”׳׳©׳×׳׳© ׳׳•׳©׳¨.')}>
              ׳׳©׳¨ ׳”׳¦׳˜׳¨׳₪׳•׳×
            </Button>
          )}
          {membership.status !== 'BLOCKED' && (
            <Button size="sm" variant="danger" loading={busy} onClick={() => updateMembership(membership, { status: 'BLOCKED' }, '׳”׳׳©׳×׳׳© ׳ ׳—׳¡׳ ׳׳”׳§׳‘׳•׳¦׳”.')}>
              ׳—׳¡׳•׳ ׳׳©׳×׳׳©
            </Button>
          )}
          {membership.status !== 'PENDING' && (
            <Button size="sm" variant="secondary" loading={busy} onClick={() => updateMembership(membership, { status: 'PENDING' }, '׳”׳׳©׳×׳׳© ׳”׳•׳—׳–׳¨ ׳׳׳¦׳‘ ׳”׳׳×׳ ׳”.')}>
              ׳”׳¡׳¨ ׳׳”׳§׳‘׳•׳¦׳”
            </Button>
          )}
          {membership.status === 'ACTIVE' && !isAdmin && (
            <Button size="sm" variant="secondary" loading={busy} onClick={() => updateMembership(membership, { role: 'GROUP_ADMIN' }, '׳”׳׳©׳×׳׳© ׳”׳•׳’׳“׳¨ ׳›׳׳ ׳”׳ ׳§׳‘׳•׳¦׳”.')}>
              ׳”׳₪׳•׳ ׳׳׳“׳׳™׳ ׳§׳‘׳•׳¦׳”
            </Button>
          )}
          {membership.status === 'ACTIVE' && isAdmin && (
            <Button size="sm" variant="secondary" loading={busy} onClick={() => updateMembership(membership, { role: 'USER' }, '׳”׳¨׳©׳׳× ׳”׳ ׳™׳”׳•׳ ׳”׳•׳¡׳¨׳”.')}>
              ׳”׳•׳¨׳“ ׳-USER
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
          ׳ ׳™׳”׳•׳ ׳§׳‘׳•׳¦׳× {DEFAULT_SIGMABIT_GROUP.name}
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
          ׳¨׳§ Super Admin ׳׳• Group Admin ׳™׳›׳•׳׳™׳ ׳׳ ׳”׳ ׳§׳‘׳•׳¦׳” ׳–׳•.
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
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>׳—׳‘׳¨׳™׳ ׳₪׳¢׳™׳׳™׳</p>
        </Card>
        <Card style={{ textAlign: 'center', padding: 'var(--space-3)' }}>
          <strong style={{ color: 'var(--color-warning)', fontSize: 'var(--font-size-xl)' }}>{pendingMembers.length}</strong>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>׳‘׳§׳©׳•׳× ׳׳׳×׳™׳ ׳•׳×</p>
        </Card>
        <Card style={{ textAlign: 'center', padding: 'var(--space-3)' }}>
          <strong style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-xl)' }}>{activeAdminCount}</strong>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>׳׳“׳׳™׳ ׳™׳ ׳₪׳¢׳™׳׳™׳</p>
        </Card>
      </div>

      {loading ? (
        <Card>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>׳˜׳•׳¢׳ ׳—׳‘׳¨׳™׳...</p>
        </Card>
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
          <section>
            <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-3)' }}>
              ׳‘׳§׳©׳•׳× ׳׳׳×׳™׳ ׳•׳×
            </h2>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {pendingMembers.length ? pendingMembers.map(renderMembershipCard) : (
                <Card><p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>׳׳™׳ ׳‘׳§׳©׳•׳× ׳׳׳×׳™׳ ׳•׳×.</p></Card>
              )}
            </div>
          </section>

          <section>
            <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-3)' }}>
              ׳—׳‘׳¨׳™׳ ׳₪׳¢׳™׳׳™׳
            </h2>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {activeMembers.length ? activeMembers.map(renderMembershipCard) : (
                <Card><p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>׳׳™׳ ׳—׳‘׳¨׳™׳ ׳₪׳¢׳™׳׳™׳ ׳׳”׳¦׳’׳”.</p></Card>
              )}
            </div>
          </section>

          {blockedMembers.length > 0 && (
            <section>
              <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-3)' }}>
                ׳׳©׳×׳׳©׳™׳ ׳—׳¡׳•׳׳™׳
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

