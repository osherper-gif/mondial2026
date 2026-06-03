import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScoreInput } from '../components/ScoreInput';
import { getHeadToHeadSummary, getTeamIntelligence } from '../data/tournament2026';
import { useApp } from '../app/AppContext';
import { matchService } from '../services/matchService';
import { predictionService } from '../services/predictionService';
import type { Match, Prediction, Team } from '../types';

const STAGE_LABELS: Record<string, string> = {
  group: 'שלב הבתים',
  round32: 'שלב 32 האחרונות',
  round16: 'שמינית גמר',
  quarter: 'רבע גמר',
  semi: 'חצי גמר',
  thirdPlace: 'משחק על המקום השלישי',
  final: 'גמר',
};

const GROUP_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'] as const;
const GROUP_LABELS = GROUP_KEYS.map((groupKey) => `בית ${groupKey}`);

const FILTER_OPTIONS = [
  { value: 'all', label: 'הכל' },
  { value: 'open', label: 'פתוחים' },
  { value: 'upcoming', label: 'בקרוב' },
  ...GROUP_KEYS.map((groupKey) => ({ value: `group-${groupKey}`, label: `בית ${groupKey}` })),
  { value: 'knockout', label: 'נוקאאוט' },
] as const;

type MatchFilter = typeof FILTER_OPTIONS[number]['value'];

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  locked: boolean;
  hasDeadline: boolean;
};

const getDeadline = (match: Match): string | null => match.predictionDeadlineAt || match.kickoffAt || match.dateTime || null;

const getCountdownParts = (deadlineIso: string | null, now: Date): CountdownParts => {
  if (!deadlineIso) return { days: 0, hours: 0, minutes: 0, locked: false, hasDeadline: false };

  const deadline = new Date(deadlineIso);
  if (Number.isNaN(deadline.getTime())) return { days: 0, hours: 0, minutes: 0, locked: false, hasDeadline: false };

  const diff = deadline.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, locked: true, hasDeadline: true };

  const totalMinutes = Math.floor(diff / 60000);
  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
    locked: false,
    hasDeadline: true,
  };
};

const isLockedByDeadline = (match: Match, now: Date): boolean => getCountdownParts(getDeadline(match), now).locked;

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

const getTeamLabel = (team: Team) => /^Winner |^Loser |^TBD$/.test(team.name)
  ? 'זהות הנבחרת תיקבע בהמשך'
  : (team.displayNameHe || team.name || 'נתון זה אינו זמין כרגע');

const getMatchGroupLabel = (match: Match): string | null => match.group?.replace('Group ', 'בית ') || null;

const getGroupKeyFromFilter = (filterValue: MatchFilter): string | null => (
  filterValue.startsWith('group-') ? filterValue.replace('group-', '') : null
);

export const PredictionsPage: React.FC = () => {
  const { currentUser, hasGroupMembership } = useApp();
  const [matches, setMatches] = useState<Match[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<MatchFilter>('all');
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const matchCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadPageData = async () => {
      if (!currentUser) return;

      setLoading(true);
      setLoadError(null);

      try {
        const [nextMatches, nextPredictions] = await Promise.all([
          matchService.getMatches(),
          predictionService.getPredictionsForUser(currentUser.uid ?? currentUser.id),
        ]);

        if (!mounted) return;
        setMatches(nextMatches);
        setPredictions(nextPredictions);
      } catch {
        if (mounted) setLoadError('לא ניתן לטעון את המשחקים והניחושים כרגע.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadPageData();

    return () => {
      mounted = false;
    };
  }, [currentUser]);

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
      return [...prev, { matchId, userId: currentUser?.uid ?? currentUser?.id ?? '', scoreA: null, scoreB: null, [field]: val }];
    });
    setSaved((current) => ({ ...current, [matchId]: false }));
  };

  const savePrediction = async (match: Match) => {
    if (!currentUser || !hasGroupMembership) {
      setLoadError('רק חברים פעילים בקבוצה יכולים לשמור ניחושים.');
      return;
    }

    const prediction = getPrediction(match.id);
    if (prediction.scoreA === null || prediction.scoreB === null) return;

    setSaving((current) => ({ ...current, [match.id]: true }));
    setLoadError(null);

    try {
      const savedPrediction = await predictionService.savePrediction({
        userId: currentUser.uid ?? currentUser.id,
        groupId: 'sigmabit',
        match,
        homeScorePrediction: prediction.scoreA,
        awayScorePrediction: prediction.scoreB,
      });
      setPredictions((current) => {
        const exists = current.some((item) => item.matchId === match.id);
        return exists
          ? current.map((item) => item.matchId === match.id ? savedPrediction : item)
          : [...current, savedPrediction];
      });
      setSaved((current) => ({ ...current, [match.id]: true }));
      setTimeout(() => setSaved((current) => ({ ...current, [match.id]: false })), 2500);
    } catch {
      setLoadError('לא ניתן לשמור את הניחוש כרגע.');
    } finally {
      setSaving((current) => ({ ...current, [match.id]: false }));
    }
  };

  const toggleMatchInfo = (matchId: string) => {
    const nextExpandedMatchId = expandedMatchId === matchId ? null : matchId;
    setExpandedMatchId(nextExpandedMatchId);

    if (nextExpandedMatchId) {
      window.setTimeout(() => {
        matchCardRefs.current[matchId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 80);
    }
  };

  const getMatchUiStatus = (match: Match) => {
    const locked = isLockedByDeadline(match, now);
    if (locked || match.status === 'LOCKED') return { value: 'locked' as const, label: 'נעול', variant: 'muted' as const, disabled: true };
    if (match.status === 'upcoming') {
      return { value: 'upcoming' as const, label: 'בקרוב', variant: 'warning' as const, disabled: true };
    }
    return { value: 'open' as const, label: 'פתוח לניחוש', variant: 'success' as const, disabled: false };
  };

  const filtered = useMemo(() => {
    const groupKey = getGroupKeyFromFilter(filter);

    if (groupKey) {
      return matches.filter((match) => match.group === `Group ${groupKey}`);
    }

    if (filter === 'knockout') {
      return matches.filter((match) => match.stage !== 'group');
    }

    if (filter === 'all') {
      return matches;
    }

    return matches.filter((match) => getMatchUiStatus(match).value === filter);
  }, [filter, matches, now]);

  const groupStageMatches = filtered.filter((match) => match.stage === 'group');
  const knockoutMatches = filtered.filter((match) => match.stage !== 'group');

  const renderMatchCard = (match: Match) => {
    const status = getMatchUiStatus(match);
    const deadline = getDeadline(match);
    const countdown = getCountdownParts(deadline, now);
    const pred = getPrediction(match.id);
    const isSaved = saved[match.id];
    const isSaving = saving[match.id];
    const canSave = !status.disabled && pred.scoreA !== null && pred.scoreB !== null;
    const expanded = expandedMatchId === match.id;

    return (
      <div
        key={match.id}
        ref={(element) => {
          matchCardRefs.current[match.id] = element;
        }}
      >
      <Card variant={status.value === 'open' ? 'elevated' : 'default'}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)', gap: 'var(--space-2)' }}>
          <Badge variant={status.variant}>{status.label}</Badge>
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
            {match.roundLabel || STAGE_LABELS[match.stage]} · {formatDate(match.dateTime)}
          </span>
        </div>

        <VisualCountdown countdown={countdown} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
            <div style={{ fontSize: 36, marginBottom: 4 }}>{match.teamA.flag}</div>
            <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
              {getTeamLabel(match.teamA)}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexShrink: 0 }}>
            <ScoreInput value={pred.scoreA} onChange={(value) => updatePrediction(match.id, 'scoreA', value)} disabled={status.disabled} />
            <span style={{ color: 'var(--color-text-muted)', fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>:</span>
            <ScoreInput value={pred.scoreB} onChange={(value) => updatePrediction(match.id, 'scoreB', value)} disabled={status.disabled} />
          </div>

          <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
            <div style={{ fontSize: 36, marginBottom: 4 }}>{match.teamB.flag}</div>
            <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
              {getTeamLabel(match.teamB)}
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-2)' }}>
          📍 {match.stadium || match.venue}{match.city ? `, ${match.city}` : ''}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
          <Button fullWidth size="sm" variant="secondary" onClick={() => toggleMatchInfo(match.id)}>
            {expanded ? 'סגור מידע על המשחק' : 'מידע על המשחק'}
          </Button>

          {expanded && <MatchIntelligenceAccordion match={match} />}

          {!status.disabled && (
            <Button
              fullWidth
              size="sm"
              variant={isSaved ? 'ghost' : 'primary'}
              onClick={() => savePrediction(match)}
              loading={isSaving}
              disabled={!canSave}
            >
              {isSaved ? 'נשמר!' : 'שמור ניחוש'}
            </Button>
          )}
        </div>
      </Card>
      </div>
    );
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--space-2)' }}>
        משחקי מונדיאל 2026
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)', fontSize: 'var(--font-size-sm)' }}>
        104 משחקים, נעילת ניחוש לפי מועד פתיחת המשחק, ומידע רקע מקומי ללא חיבור API חיצוני.
      </p>

      <Card style={{ marginBottom: 'var(--space-5)', background: 'rgba(0,200,81,0.06)' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
          לוח המשחקים עודכן לפי טורניר מונדיאל 2026. בשלבי הנוקאאוט, זהות הנבחרות תתעדכן לאחר שייקבעו העולות.
        </p>
      </Card>

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', overflowX: 'auto', paddingBottom: 4 }}>
        {FILTER_OPTIONS.map(({ value: val, label }) => (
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

      {loadError && (
        <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(255,170,0,0.08)' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{loadError}</p>
        </Card>
      )}

      {loading ? (
        <Card style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען משחקים וניחושים...</p>
        </Card>
      ) : (
        <>
      {filtered.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: 'var(--space-10)' }}>
          <p style={{ fontSize: 48 }}>🔍</p>
          <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-4)' }}>אין משחקים להצגה</p>
        </Card>
      ) : (
        <>
          {groupStageMatches.length > 0 && (
            <section style={{ marginBottom: 'var(--space-7)' }}>
              <h2 style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                marginBottom: 'var(--space-4)',
              }}>
                שלב הבתים
              </h2>

              {GROUP_LABELS.map((groupLabel) => {
                const matchesForGroup = groupStageMatches.filter((match) => getMatchGroupLabel(match) === groupLabel);
                if (matchesForGroup.length === 0) return null;

                return (
                  <div key={groupLabel} style={{ marginBottom: 'var(--space-6)' }}>
                    <h3 style={{
                      fontSize: 'var(--font-size-md)',
                      fontWeight: 700,
                      color: 'var(--color-green-primary)',
                      marginBottom: 'var(--space-3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                    }}>
                      <span style={{ width: 3, height: 20, background: 'var(--gradient-green)', borderRadius: 2, display: 'inline-block' }} />
                      {groupLabel}
                      <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', fontWeight: 500 }}>
                        {matchesForGroup.length} משחקים
                      </span>
                    </h3>
                    <div className="match-card-grid">
                      {matchesForGroup.map(renderMatchCard)}
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {knockoutMatches.length > 0 && (
            <section style={{ marginBottom: 'var(--space-7)' }}>
              <h2 style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: 800,
                color: 'var(--color-text-primary)',
                marginBottom: 'var(--space-2)',
              }}>
                שלבי נוקאאוט
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', marginBottom: 'var(--space-4)' }}>
                זהות הנבחרות תיקבע לפי תוצאות השלבים הקודמים.
              </p>
              {([...new Set(knockoutMatches.map((match) => match.stage))]).map((stage) => {
                const matchesForStage = knockoutMatches.filter((match) => match.stage === stage);
                return (
                  <div key={stage} style={{ marginBottom: 'var(--space-6)' }}>
                    <h3 style={{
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
                    </h3>
                    <div className="match-card-grid">
                      {matchesForStage.map(renderMatchCard)}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </>
      )}
        </>
      )}
    </div>
  );
};

const VisualCountdown: React.FC<{ countdown: CountdownParts }> = ({ countdown }) => {
  if (!countdown.hasDeadline) {
    return (
      <Card style={{ padding: 'var(--space-2) var(--space-3)', marginBottom: 'var(--space-3)', background: 'rgba(255,255,255,0.04)' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>נעילת ניחוש</p>
        <p style={{ color: 'var(--color-text-secondary)', fontWeight: 700, fontSize: 'var(--font-size-sm)', marginTop: 2 }}>אין מועד נעילה מאומת</p>
      </Card>
    );
  }

  if (countdown.locked) {
    return (
      <Card style={{ padding: 'var(--space-2) var(--space-3)', marginBottom: 'var(--space-3)', background: 'rgba(255,176,0,0.08)' }}>
        <p style={{ color: 'var(--color-warning)', fontWeight: 800, fontSize: 'var(--font-size-sm)' }}>הניחוש נעול</p>
      </Card>
    );
  }

  return (
    <Card style={{ padding: 'var(--space-2) var(--space-3)', marginBottom: 'var(--space-3)', background: 'rgba(255,255,255,0.04)' }}>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-2)' }}>נסגר בעוד</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-2)' }}>
        <TimerBox value={countdown.days} label="ימים" />
        <TimerBox value={countdown.hours} label="שעות" />
        <TimerBox value={countdown.minutes} label="דקות" />
      </div>
    </Card>
  );
};

const TimerBox: React.FC<{ value: number; label: string }> = ({ value, label }) => (
  <div style={{
    border: '1px solid rgba(0,200,81,0.22)',
    borderRadius: 'var(--radius-sm)',
    padding: 'var(--space-2)',
    textAlign: 'center',
    background: 'rgba(0,200,81,0.07)',
  }}>
    <div style={{ color: 'var(--color-green-primary)', fontWeight: 900, fontSize: 'var(--font-size-lg)' }}>{String(value).padStart(2, '0')}</div>
    <div style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>{label}</div>
  </div>
);

const MatchIntelligenceAccordion: React.FC<{ match: Match }> = ({ match }) => {
  const homeIntel = getTeamIntelligence(match.teamA.name);
  const awayIntel = getTeamIntelligence(match.teamB.name);
  const headToHead = getHeadToHeadSummary(match.teamA.name, match.teamB.name);

  return (
    <div style={{
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--space-3)',
      background: 'rgba(255,255,255,0.035)',
      display: 'grid',
      gap: 'var(--space-3)',
    }}>
      <InfoRow label="פרטי משחק" value={`${getTeamLabel(match.teamA)} מול ${getTeamLabel(match.teamB)}`} />
      <InfoRow label="שעה ותאריך" value={formatDate(match.dateTime)} />
      <InfoRow label="מועד נעילת ניחוש" value={getDeadline(match) ? formatDate(getDeadline(match) as string) : 'אין מועד נעילה מאומת'} />
      <InfoRow label="אצטדיון ועיר" value={`${match.stadium || match.venue}${match.city ? `, ${match.city}` : ''}`} />
      <InfoRow label="שלב" value={match.roundLabel || STAGE_LABELS[match.stage]} />
      <TeamIntelligenceBlock team={match.teamA} intelligence={homeIntel} />
      <TeamIntelligenceBlock team={match.teamB} intelligence={awayIntel} />
      <InfoRow label="ראש בראש" value={headToHead} />
      <InfoRow label="מקור מידע" value="מידע זה מבוסס על נתוני רקע מקומיים ויעודכן לפני המשחק." />
    </div>
  );
};

const TeamIntelligenceBlock: React.FC<{
  team: Team;
  intelligence: ReturnType<typeof getTeamIntelligence>;
}> = ({ team, intelligence }) => {
  const isPlaceholder = /^Winner |^Loser |^TBD$/.test(team.name);

  return (
    <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
      <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: 'var(--space-2)' }}>
        {team.flag} {getTeamLabel(team)}
      </h3>
      {isPlaceholder ? (
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.5 }}>
          זהות הנבחרת תיקבע בהמשך. נתוני ranking וכושר יוצגו לאחר קביעת היריבה.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <InfoRow label="FIFA ranking" value={intelligence.fifaRanking ? `מקום ${intelligence.fifaRanking}` : 'נתון זה אינו זמין כרגע'} />
          <InfoRow label="5 משחקים אחרונים" value={intelligence.lastFive.length ? intelligence.lastFive.join(' | ') : 'נתון זה אינו זמין כרגע'} />
          <InfoRow label="שערי זכות" value={intelligence.goalsFor !== null ? String(intelligence.goalsFor) : 'נתון זה אינו זמין כרגע'} />
          <InfoRow label="שערי חובה" value={intelligence.goalsAgainst !== null ? String(intelligence.goalsAgainst) : 'נתון זה אינו זמין כרגע'} />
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
