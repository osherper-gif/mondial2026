import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import type { GroupMembership } from '../domain/group';
import { routePaths } from '../routes/routePaths';
import { DEFAULT_SIGMABIT_GROUP, groupService } from '../services/groupService';

export const GroupSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, hasGroupMembership, refreshMemberships, setCurrentUser } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJoinSigmabit = async () => {
    if (!currentUser) {
      setError('לא נמצא משתמש מחובר.');
      return;
    }

    setLoading(true);
    setError(null);

    const uid = currentUser.uid ?? currentUser.id;
    const now = new Date().toISOString();
    const membership: GroupMembership = {
      id: `${DEFAULT_SIGMABIT_GROUP.id}_${uid}`,
      groupId: DEFAULT_SIGMABIT_GROUP.id,
      userId: uid,
      role: 'USER',
      status: 'ACTIVE',
      joinedAt: now,
      approvedBy: 'system',
    };

    try {
      await groupService.ensureDefaultSigmabitGroup();
      await groupService.createOrUpdateMembership(membership);
      await refreshMemberships();
      setCurrentUser({
        ...currentUser,
        groupId: DEFAULT_SIGMABIT_GROUP.id,
        approved: true,
      });
      navigate(routePaths.sigmabitGroup);
    } catch {
      setError('ההצטרפות לקבוצה נכשלה. נסו שוב.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--gradient-hero)',
      direction: 'rtl',
      padding: 'var(--space-6)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
          <span style={{ fontSize: 48, display: 'block', marginBottom: 'var(--space-2)' }}>🏢</span>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)', color: 'var(--color-text-primary)' }}>
            ריכוז קבוצות
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            כרגע זמינה קבוצת סיגמאביט בלבד. בעתיד יתווספו קבוצות נוספות.
          </p>
        </div>

        <Card>
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <h2 style={{ color: 'var(--color-green-primary)', fontWeight: 700, fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>
              {DEFAULT_SIGMABIT_GROUP.name}
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', lineHeight: 1.5, marginBottom: 'var(--space-3)' }}>
              {DEFAULT_SIGMABIT_GROUP.description}
            </p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
              קוד הזמנה: {DEFAULT_SIGMABIT_GROUP.inviteCode}
            </p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--space-2)' }}>
              כ-70 משתתפים צפויים בקבוצת ה-MVP
            </p>
          </div>

          {error && (
            <p style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-3)' }}>
              ⚠ {error}
            </p>
          )}

          <Button
            type="button"
            fullWidth
            size="lg"
            loading={loading}
            onClick={hasGroupMembership ? () => navigate(routePaths.sigmabitGroup) : handleJoinSigmabit}
          >
            {hasGroupMembership ? 'כניסה לקבוצה' : 'הצטרפות לקבוצת סיגמאביט'}
          </Button>
        </Card>
      </div>
    </div>
  );
};
