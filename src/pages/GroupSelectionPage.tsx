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
      setError('בקשת ההצטרפות נכשלה. ייתכן שנדרש עדכון Firestore Rules כדי לאפשר יצירת membership במצב PENDING.');
    } finally {
      setLoading(false);
    }
  };

  const showPendingState = hasPendingGroupMembership || requestSent;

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
      <div style={{ width: '100%', maxWidth: 720 }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
          <span style={{ fontSize: 48, display: 'block', marginBottom: 'var(--space-2)' }}>🏢</span>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)', color: 'var(--color-text-primary)' }}>
            ריכוז קבוצות
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
            כרגע זמינה קבוצת סיגמאביט בלבד. בעתיד יתווספו קבוצות נוספות.
          </p>
        </div>

        <div className="desktop-content-grid">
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

            {showPendingState && (
              <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(255,170,0,0.08)' }}>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                  בקשתך להצטרף לקבוצת סיגמאביט נשלחה לאישור מנהל הקבוצה.
                </p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-2)' }}>
                  לאחר אישור אדמין תוכל לראות ניחושים, דירוג והודעות קבוצה.
                </p>
              </Card>
            )}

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
              disabled={showPendingState}
              onClick={hasGroupMembership ? () => navigate(routePaths.sigmabitGroup) : handleJoinSigmabit}
            >
              {hasGroupMembership ? 'כניסה לקבוצה' : showPendingState ? 'ממתין לאישור מנהל' : 'הצטרפות לסיגמאביט'}
            </Button>
          </Card>

          <Card className="desktop-side-panel">
            <h2 style={{ color: 'var(--color-text-primary)', fontWeight: 800, fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-3)' }}>
              מה קורה אחרי בקשה?
            </h2>
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              {[
                'בקשת הצטרפות נוצרת בסטטוס PENDING.',
                'מנהל הקבוצה מאשר או דוחה את המשתמש.',
                'רק משתמש ACTIVE רואה ניחושים, דירוג והודעות.',
              ].map((text, index) => (
                <p key={text} style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                  {index + 1}. {text}
                </p>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
