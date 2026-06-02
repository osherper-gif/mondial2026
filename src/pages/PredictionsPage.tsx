import React, { useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScoreInput } from '../components/ScoreInput';
import { MOCK_MATCHES, MOCK_PREDICTIONS } from '../mock/data';
import type { Match, Prediction } from '../types';

const STAGE_LABELS: Record<string, string> = {
  group: 'שלב הבתים',
  round16: 'שמינית גמר',
  quarter: 'רבע גמר',
  semi: 'חצי גמר',
  final: 'גמר',
};

type DemoStatus = 'upcoming' | 'open' | 'locked';

const STATUS_CONFIG: Record<DemoStatus, { label: string; variant: 'success' | 'warning' | 'muted'; disabled: boolean }> = {
  upcoming: { label: '⏳ בקרוב', variant: 'warning', disabled: true },
  open: { label: '🟢 פתוח לניחוש', variant: 'success', disabled: false },
  locked: { label: '🔒 נעול לדוגמה', variant: 'muted', disabled: true },
};

const getDemoStatus = (match: Match): DemoStatus => {
  if (match.status === 'open') return 'open';
  if (match.status === 'upcoming') return 'upcoming';
  return 'locked';
};

export const PredictionsPage: React.FC = () => {
  const [predictions, setPredictions] = useState<Prediction[]>(MOCK_PREDICTIONS);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<'all' | DemoStatus>('all');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const getPrediction = (matchId: string) =>
    predictions.find((prediction) => prediction.matchId === matchId) || {
      matchId,
      userId: 'u1',
      scoreA: null,
      scoreB: null,
    };

  const updatePrediction = (matchId: string, field: 'scoreA' | 'scoreB', val: number | null) => {
    setPredictions((prev) => {
      const existing = prev.find((prediction) => prediction.matchId === matchId);
      if (existing) {
        return prev.map((prediction) => prediction.matchId === matchId ? { ...prediction, [field]: val } : prediction);
      }
      return [...prev, { matchId, userId: 'u1', scoreA: null, scoreB: null, [field]: val }];
    });
    setSaved((current) => ({ ...current, [matchId]: false }));
  };

  const savePrediction = async (matchId: string) => {
    setSaving((current) => ({ ...current, [matchId]: true }));
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSaving((current) => ({ ...current, [matchId]: false }));
    setSaved((current) => ({ ...current, [matchId]: true }));
    setTimeout(() => setSaved((current) => ({ ...current, [matchId]: false })), 2500);
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });

  const filtered = filter === 'all'
    ? MOCK_MATCHES
    : MOCK_MATCHES.filter((match) => getDemoStatus(match) === filter);
  const stages = [...new Set(filtered.map((match) => match.stage))];

  return (
    <div className="page-wrapper animate-fade-in">
      <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)' }}>
        משחקים ראשונים לניחוש ⚽
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)' }}>
        נחש לפני שהמשחק ננעל. ניחושים לאחר נעילה לא יתקבלו.
      </p>
      <Card style={{ marginBottom: 'var(--space-5)', background: 'rgba(0,200,81,0.06)' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
          לוח המשחקים המלא ייטען בהמשך לאחר אישור נתוני הטורניר. המשחקים כאן הם נתוני דמו, ולכן לא מוצגות תוצאות אמיתיות.
        </p>
      </Card>

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', overflowX: 'auto', paddingBottom: 4 }}>
        {([
          ['all', 'הכל'],
          ['open', 'פתוחים'],
          ['locked', 'נעולים לדוגמה'],
          ['upcoming', 'בקרוב'],
        ] as const).map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            background: filter === val ? 'var(--gradient-button)' : 'rgba(0,200,81,0.08)',
            color: filter === val ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
            fontWeight: filter === val ? 700 : 500,
            fontSize: 'var(--font-size-sm)',
            border: 'none',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            boxShadow: filter === val ? 'var(--shadow-button)' : 'none',
            flexShrink: 0,
          }}>{label}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: 'var(--space-10)' }}>
          <p style={{ fontSize: 48 }}>🔍</p>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-4)' }}>אין משחקים להצגה</p>
        </Card>
      ) : (
        stages.map((stage) => {
          const stageMatches = filtered.filter((match) => match.stage === stage);
          return (
            <div key={stage} style={{ marginBottom: 'var(--space-6)' }}>
              <h2 style={{
                fontSize: 'var(--font-size-md)',
                fontWeight: 700,
                color: 'var(--color-green-primary)',
                marginBottom: 'var(--space-3)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
              }}>
                <span style={{ width: 3, height: 20, background: 'var(--gradient-green)', borderRadius: 2, display: 'inline-block' }} />
                {STAGE_LABELS[stage]}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {stageMatches.map((match) => {
                  const demoStatus = getDemoStatus(match);
                  const cfg = STATUS_CONFIG[demoStatus];
                  const pred = getPrediction(match.id);
                  const isSaved = saved[match.id];
                  const isSaving = saving[match.id];
                  const canSave = !cfg.disabled && pred.scoreA !== null && pred.scoreB !== null;

                  return (
                    <Card key={match.id} variant={demoStatus === 'open' ? 'elevated' : 'default'}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
                        <Badge variant={cfg.variant}>{cfg.label}</Badge>
                        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                          {formatDate(match.dateTime)}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <div style={{ fontSize: 36, marginBottom: 4 }}>{match.teamA.flag}</div>
                          <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                            {match.teamA.name}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexShrink: 0 }}>
                          <ScoreInput value={pred.scoreA} onChange={(value) => updatePrediction(match.id, 'scoreA', value)} disabled={cfg.disabled} />
                          <span style={{ color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>:</span>
                          <ScoreInput value={pred.scoreB} onChange={(value) => updatePrediction(match.id, 'scoreB', value)} disabled={cfg.disabled} />
                        </div>

                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <div style={{ fontSize: 36, marginBottom: 4 }}>{match.teamB.flag}</div>
                          <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                            {match.teamB.name}
                          </div>
                        </div>
                      </div>

                      <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-2)' }}>
                        📍 {match.venue}
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
                        <Button fullWidth size="sm" variant="secondary" onClick={() => setSelectedMatch(match)}>
                          מידע על המשחק
                        </Button>

                        {!cfg.disabled && (
                          <Button
                            fullWidth
                            size="sm"
                            variant={isSaved ? 'ghost' : 'primary'}
                            onClick={() => savePrediction(match.id)}
                            loading={isSaving}
                            disabled={!canSave}
                          >
                            {isSaved ? '✅ נשמר!' : '💾 שמור ניחוש'}
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })
      )}

      {selectedMatch && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.55)',
          zIndex: 300,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          padding: 'var(--space-4)',
          direction: 'rtl',
        }} onClick={() => setSelectedMatch(null)}>
          <div style={{ width: '100%', maxWidth: 520 }} onClick={(event) => event.stopPropagation()}>
            <Card style={{
              width: '100%',
              maxHeight: '82vh',
              overflowY: 'auto',
              marginBottom: 'env(safe-area-inset-bottom)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)', color: 'var(--color-text-primary)' }}>
                  {selectedMatch.teamA.name} נגד {selectedMatch.teamB.name}
                </h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', marginTop: 4 }}>
                  {STAGE_LABELS[selectedMatch.stage]} · {formatDate(selectedMatch.dateTime)}
                </p>
              </div>
              <button onClick={() => setSelectedMatch(null)} style={{
                background: 'rgba(255,255,255,0.08)',
                color: 'var(--color-text-secondary)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                width: 34,
                height: 34,
                cursor: 'pointer',
                flexShrink: 0,
              }}>
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <InfoRow label="פרטי משחק" value={`${selectedMatch.teamA.name} מול ${selectedMatch.teamB.name}`} />
              <InfoRow label="שעה ותאריך" value={formatDate(selectedMatch.dateTime)} />
              <InfoRow label="אצטדיון" value={selectedMatch.venue} />
              <InfoRow label="שלב" value={STAGE_LABELS[selectedMatch.stage]} />
              <InfoRow label="מה כדאי לבדוק לפני ניחוש" value="כושר אחרון, הרכבים, פציעות, עומס משחקים ומיקום המשחק." />
              <InfoRow label="כושר אחרון" value="יתעדכן בהמשך" />
              <InfoRow label="פציעות/מורחקים" value="יתעדכן בהמשך" />
              <InfoRow label="הרכבים משוערים" value="יתעדכן סמוך למשחק" />
              <InfoRow label="מפגשי עבר" value="יתעדכן בהמשך" />
            </div>

            <Card style={{ marginTop: 'var(--space-4)', background: 'rgba(79,195,247,0.08)' }}>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                מידע רקע מלא יתווסף לאחר חיבור מקור נתוני משחקים. בשלב זה לא מוצגים נתוני פציעות, סגלים או כושר שאינם מאומתים.
              </p>
            </Card>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
    <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginBottom: 3 }}>{label}</p>
    <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.5 }}>{value}</p>
  </div>
);
