import React, { useEffect, useState } from 'react';
import { useApp } from '../app/AppContext';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DEFAULT_SIGMABIT_GROUP, getAvailableGroupById } from '../services/groupService';
import { groupMessagesService, type GroupMessage } from '../services/groupMessagesService';
import { permissionsService } from '../services/permissionsService';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

interface GroupMessagesPageProps {
  groupId?: string;
}

export const GroupMessagesPage: React.FC<GroupMessagesPageProps> = ({ groupId = DEFAULT_SIGMABIT_GROUP.id }) => {
  const { currentUser, memberships } = useApp();
  const group = getAvailableGroupById(groupId) || DEFAULT_SIGMABIT_GROUP;
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [message, setMessage] = useState('');
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasActiveMembershipInGroup = memberships.some((membership) => (
    membership.groupId === group.id && membership.status === 'ACTIVE'
  ));
  const canManageMessages = permissionsService.canAccessSuperAdmin(currentUser)
    || permissionsService.canManageGroup(
      currentUser,
      { id: group.id, adminId: '', memberIds: [], name: group.name },
      memberships,
    );

  useEffect(() => {
    let mounted = true;
    if (!hasActiveMembershipInGroup && !canManageMessages) {
      setMessages([]);
      setLoading(false);
      return () => {
        mounted = false;
      };
    }

    setLoading(true);
    groupMessagesService.listMessages(group.id)
      .then((nextMessages) => {
        if (mounted) setMessages(nextMessages);
      })
      .catch(() => {
        if (mounted) setError('לא ניתן לטעון את ההודעות כרגע.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [group.id, hasActiveMembershipInGroup, canManageMessages]);

  if (!currentUser) return null;

  const handleSubmit = async () => {
    if (!hasActiveMembershipInGroup) {
      setError('רק חברים פעילים בקבוצה יכולים לפרסם הודעה.');
      return;
    }

    const trimmed = message.trim();
    if (!trimmed) {
      setError('יש לכתוב הודעה לפני הפרסום.');
      return;
    }

    setPosting(true);
    setError(null);

    try {
      const nextMessage = await groupMessagesService.createMessage({
        groupId: group.id,
        userId: currentUser.uid ?? currentUser.id,
        authorName: `${currentUser.firstName} ${currentUser.lastName}`.trim(),
        message: trimmed,
      });

      setMessages((current) => [nextMessage, ...current]);
      setMessage('');
    } catch {
      setError('לא ניתן לפרסם את ההודעה כרגע.');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (item: GroupMessage) => {
    const userId = currentUser.uid ?? currentUser.id;
    if (!canManageMessages && item.userId !== userId) {
      setError('ניתן להסיר רק הודעות שכתבת.');
      return;
    }

    setError(null);
    await groupMessagesService.deleteMessage(item.id);
    setMessages((current) => current.filter((messageItem) => messageItem.id !== item.id));
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="desktop-content-grid">
        <section>
          <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)' }}>
            הודעות {group.name}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-5)', fontSize: 'var(--font-size-sm)' }}>
            הודעות פנימיות לחברי קבוצת {group.name}.
          </p>

          {!hasActiveMembershipInGroup && !canManageMessages && (
            <Card style={{ marginBottom: 'var(--space-5)', background: 'rgba(255,170,0,0.08)' }}>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                רק חברים פעילים בקבוצת {group.name} יכולים לצפות בהודעות הקבוצה.
              </p>
            </Card>
          )}

          {(hasActiveMembershipInGroup || canManageMessages) && <Card style={{ marginBottom: 'var(--space-5)' }}>
            <label style={{ display: 'block', color: 'var(--color-text-secondary)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
              כתיבת הודעה
            </label>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              placeholder="כתבו הודעה לחברי הקבוצה..."
              disabled={!hasActiveMembershipInGroup || posting}
              style={{
                width: '100%',
                resize: 'vertical',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'rgba(255,255,255,0.04)',
                color: 'var(--color-text-primary)',
                padding: 'var(--space-3)',
                fontSize: 'var(--font-size-md)',
                lineHeight: 1.6,
                marginBottom: 'var(--space-3)',
              }}
            />
            {error && (
              <p style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-3)' }}>
                {error}
              </p>
            )}
            <Button fullWidth size="md" loading={posting} disabled={!hasActiveMembershipInGroup} onClick={handleSubmit}>
              פרסם
            </Button>
          </Card>}

          {loading ? (
            <Card>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען הודעות...</p>
            </Card>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {messages.length === 0 && (
                <Card>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>אין הודעות להצגה כרגע.</p>
                </Card>
              )}
              {messages.map((item) => {
                const isOwnMessage = item.userId === (currentUser.uid ?? currentUser.id);
                return (
                  <Card key={item.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
                      <strong style={{ color: 'var(--color-text-primary)' }}>{item.authorName || 'חבר קבוצה'}</strong>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>{formatDate(item.createdAt)}</span>
                    </div>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.7 }}>
                      {item.message}
                    </p>
                    {(isOwnMessage || canManageMessages) && (
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(item)} style={{ marginTop: 'var(--space-3)' }}>
                        הסר הודעה
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        <aside className="desktop-side-panel">
          <Card>
            <h2 style={{ fontSize: 'var(--font-size-md)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
              מי יכול לפרסם?
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
              משתמשים פעילים בקבוצת {group.name} יכולים לקרוא ולפרסם הודעות. משתמשים שממתינים לאישור לא יכולים לפרסם.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
};
