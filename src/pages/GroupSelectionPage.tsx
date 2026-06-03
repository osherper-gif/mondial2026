import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import type { GroupMembership } from '../domain/group';
import { routePaths } from '../routes/routePaths';
import { DEFAULT_SIGMABIT_GROUP, groupService } from '../services/groupService';

const getJoinStatusLabel = (
  hasActiveMembership: boolean,
  hasPendingMembership: boolean,
  requestSent: boolean,
) => {
  if (hasActiveMembership) return 'פעיל';
  if (hasPendingMembership || requestSent) return 'ממתין לאישור';
  return 'לא הצטרפתי';
};

export const GroupSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentUser,
    hasGroupMembership,
    hasPendingGroupMembership,
    refreshMemberships,
    setCurrentUser,
  } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestSent, setRequestSent] = useState(false);

  const showPendingState = hasPendingGroupMembership || requestSent;
  const statusLabel = getJoinStatusLabel(hasGroupMembership, hasPendingGroupMembership, requestSent);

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
      status: 'PENDING',
      joinedAt: now,
      approvedBy: 'system-request',
    };

    try {
      await groupService.ensureDefaultSigmabitGroup();
      await groupService.createOrUpdateMembership(membership);
      await refreshMemberships();
      setCurrentUser({
        ...currentUser,
        groupId: DEFAULT_SIGMABIT_GROUP.id,
        approved: false,
      });
      setRequestSent(true);
    } catch {
      setError('לא ניתן לשלוח את בקשת ההצטרפות כרגע. נסה שוב מאוחר יותר.');
    } finally {
      setLoading(false);
    }
  };

  const buttonLabel = hasGroupMembership
    ? 'כניסה לקבוצה'
    : showPendingState
      ? 'ממתין לאישור'
      : 'הצטרפות';

  return (
    <div className="page-wrapper animate-fade-in groups-hub-page">
      <div style={{ width: '100%', maxWidth: 860, margin: '0 auto' }}>
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)' }}>
            ריכוז קבוצות
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.7 }}>
            כאן יופיעו קבוצות הניחושים הזמינות עבורך.
          </p>
        </div>

        <Card variant="elevated" style={{ marginBottom: 'var(--space-5)' }}>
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
                {DEFAULT_SIGMABIT_GROUP.name}
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', lineHeight: 1.6, marginTop: 'var(--space-2)' }}>
                קבוצת ניחושי מונדיאל 2026 של סיגמאביט
              </p>
            </div>
            <span style={{
              color: hasGroupMembership ? 'var(--color-green-primary)' : showPendingState ? 'var(--color-warning)' : 'var(--color-text-muted)',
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
              מספר משתתפים צפוי: כ-70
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
                בקשתך להצטרף לקבוצת סיגמאביט נשלחה לאישור מנהל הקבוצה.
              </p>
            </Card>
          )}

          {error && (
            <p style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-3)' }}>
              {error}
            </p>
          )}

          <Button
            type="button"
            fullWidth
            size="lg"
            loading={loading}
            disabled={showPendingState}
            onClick={hasGroupMembership ? () => navigate(routePaths.sigmabitGroup) : handleJoinSigmabit}
          >
            {buttonLabel}
          </Button>
        </Card>

        <Card>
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
