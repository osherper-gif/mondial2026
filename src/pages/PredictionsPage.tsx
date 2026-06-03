import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ScoreInput } from '../components/ScoreInput';
import { getHeadToHeadSummary, getTeamIntelligence } from '../data/tournament2026';
import { useApp } from '../app/AppContext';
import { crowdPredictionService, type CrowdPredictionInsight } from '../services/crowdPredictionService';
import { DEFAULT_SIGMABIT_GROUP, getAvailableGroupById } from '../services/groupService';
import { matchService } from '../services/matchService';
import { permissionsService } from '../services/permissionsService';
import { PredictionSaveError, predictionService } from '../services/predictionService';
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
  { value: 'upcoming', label: 'עתידיים' },
  ...GROUP_KEYS.map((groupKey) => ({ value: `group-${groupKey}`, label: `בית ${groupKey}` })),
  { value: 'knockout', label: 'נוקאאוט' },
] as const;

type MatchFilter = typeof FILTER_OPTIONS[number]['value'];

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  totalMinutes: number;
  totalInitialMinutes: number;
  locked: boolean;
  hasDeadline: boolean;
};

const getDeadline = (match: Match): string | null => match.predictionDeadlineAt || match.kickoffAt || match.dateTime || null;

const getCountdownParts = (deadlineIso: string | null, now: Date): CountdownParts => {
  if (!deadlineIso) return { days: 0, hours: 0, minutes: 0, totalMinutes: 0, totalInitialMinutes: 0, locked: false, hasDeadline: false };

  const deadline = new Date(deadlineIso);
  if (Number.isNaN(deadline.getTime())) return { days: 0, hours: 0, minutes: 0, totalMinutes: 0, totalInitialMinutes: 0, locked: false, hasDeadline: false };

  const diff = deadline.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, totalMinutes: 0, totalInitialMinutes: 10080, locked: true, hasDeadline: true };

  const totalMinutes = Math.floor(diff / 60000);
  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
    totalMinutes,
    totalInitialMinutes: Math.max(totalMinutes, 10080),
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
  : (team.displayNameHe || team.name || 'מידע מקומי מוגבל');

const getMatchGroupLabel = (match: Match): string | null => match.group?.replace('Group ', 'בית ') || null;

const getGroupKeyFromFilter = (filterValue: MatchFilter): string | null => (
  filterValue.startsWith('group-') ? filterValue.replace('group-', '') : null
);

const FORM_LABELS: Record<string, { label: string; color: string }> = {
  W: { label: 'ניצחון', color: '#22c55e' },
  D: { label: 'תיקו', color: '#f8fafc' },
  L: { label: 'הפסד', color: '#ef4444' },
};

const KEY_PLAYERS: Record<string, { keyPlayer: string; topScorer: string; standout: string }> = {
  Argentina: { keyPlayer: 'Lionel Messi', topScorer: 'Lautaro Martinez', standout: 'Julian Alvarez' },
  Brazil: { keyPlayer: 'Vinicius Junior', topScorer: 'Rodrygo', standout: 'Bruno Guimaraes' },
  France: { keyPlayer: 'Kylian Mbappe', topScorer: 'Kylian Mbappe', standout: 'Antoine Griezmann' },
  Spain: { keyPlayer: 'Pedri', topScorer: 'Alvaro Morata', standout: 'Lamine Yamal' },
  England: { keyPlayer: 'Jude Bellingham', topScorer: 'Harry Kane', standout: 'Bukayo Saka' },
  Germany: { keyPlayer: 'Jamal Musiala', topScorer: 'Kai Havertz', standout: 'Florian Wirtz' },
  Portugal: { keyPlayer: 'Bruno Fernandes', topScorer: 'Cristiano Ronaldo', standout: 'Bernardo Silva' },
  Netherlands: { keyPlayer: 'Virgil van Dijk', topScorer: 'Cody Gakpo', standout: 'Xavi Simons' },
  Belgium: { keyPlayer: 'Kevin De Bruyne', topScorer: 'Romelu Lukaku', standout: 'Jeremy Doku' },
  Croatia: { keyPlayer: 'Luka Modric', topScorer: 'Andrej Kramaric', standout: 'Mateo Kovacic' },
  Mexico: { keyPlayer: 'Edson Alvarez', topScorer: 'Santiago Gimenez', standout: 'Hirving Lozano' },
  'United States': { keyPlayer: 'Christian Pulisic', topScorer: 'Folarin Balogun', standout: 'Weston McKennie' },
  Canada: { keyPlayer: 'Alphonso Davies', topScorer: 'Jonathan David', standout: 'Tajon Buchanan' },
  Morocco: { keyPlayer: 'Achraf Hakimi', topScorer: 'Youssef En-Nesyri', standout: 'Sofyan Amrabat' },
  Uruguay: { keyPlayer: 'Federico Valverde', topScorer: 'Darwin Nunez', standout: 'Ronald Araujo' },
  Japan: { keyPlayer: 'Takefusa Kubo', topScorer: 'Takumi Minamino', standout: 'Kaoru Mitoma' },
  Switzerland: { keyPlayer: 'Granit Xhaka', topScorer: 'Breel Embolo', standout: 'Manuel Akanji' },
  'South Korea': { keyPlayer: 'Son Heung-min', topScorer: 'Son Heung-min', standout: 'Lee Kang-in' },
};

const RECENT_MEETINGS: Record<string, string[]> = {
  'Mexico::South Africa': ['2010: דרום אפריקה 1-1 מקסיקו', '2005: מקסיקו 1-2 דרום אפריקה', '1993: מקסיקו 4-0 דרום אפריקה'],
  'Brazil::Morocco': ['2023: מרוקו 2-1 ברזיל', '1998: ברזיל 3-0 מרוקו'],
  'France::Norway': ['2014: צרפת 4-0 נורבגיה', '1998: נורבגיה 2-1 צרפת'],
  'Spain::Uruguay': ['2013: ספרד 2-1 אורוגוואי', '2013: ספרד 3-1 אורוגוואי', '2005: ספרד 2-0 אורוגוואי'],
};

const getFormTokens = (lastFive: string[], teamName: string) => (
  lastFive.slice(0, 5).map((result) => {
    const scoreMatch = result.match(/(\d+)-(\d+)/);
    if (!scoreMatch) return 'D';
    const [, first, second] = scoreMatch;
    const teamAppearsFirst = result.trim().startsWith(teamName);
    const teamGoals = Number(teamAppearsFirst ? first : second);
    const opponentGoals = Number(teamAppearsFirst ? second : first);
    if (teamGoals > opponentGoals) return 'W';
    if (teamGoals < opponentGoals) return 'L';
    return 'D';
  })
);

const getRecentMeetings = (homeTeam: string, awayTeam: string): string[] => (
  RECENT_MEETINGS[[homeTeam, awayTeam].sort().join('::')] || []
);

const getMatchImportance = (match: Match): string => {
  if (match.stage === 'final') return 'משחק מכריע על התואר.';
  if (match.stage === 'semi') return 'ניצחון יעלה לגמר, הפסד יעביר למשחק על המקום השלישי.';
  if (match.stage !== 'group') return 'משחק נוקאאוט: המנצחת ממשיכה לשלב הבא.';
  if (match.id === 'M001') return 'משחק פתיחה עם משמעות מורלית גבוהה לבית.';
  if (match.group && ['M065', 'M066', 'M067', 'M068', 'M069', 'M070', 'M071', 'M072'].includes(match.id)) {
    return 'משחק מחזור אחרון שעשוי להכריע עלייה לשלב הבא.';
  }
  return 'ניצחון יכול לבנות יתרון בבית, הפסד עלול לסבך את תמונת העלייה.';
};

interface PredictionsPageProps {
  groupId?: string;
}

export const PredictionsPage: React.FC<PredictionsPageProps> = ({ groupId = DEFAULT_SIGMABIT_GROUP.id }) => {
  const {
    currentUser,
    memberships,
    refreshMemberships,
  } = useApp();
  const group = getAvailableGroupById(groupId) || DEFAULT_SIGMABIT_GROUP;
  const hasGroupMembership = memberships.some((membership) => (
    membership.groupId === group.id && membership.status === 'ACTIVE'
  ));
  const hasPendingGroupMembership = memberships.some((membership) => (
    membership.groupId === group.id && membership.status === 'PENDING'
  ));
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
  const canViewGroupContent = permissionsService.canAccessSuperAdmin(currentUser) || hasGroupMembership;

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
        await refreshMemberships();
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
  }, [currentUser, group.id]);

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
    if (!currentUser) {
      setLoadError('לא נמצא משתמש מחובר. התחבר מחדש ונסה שוב.');
      return;
    }

    const latestMemberships = await refreshMemberships();
    const activeMembership = latestMemberships.find((membership) => (
      membership.groupId === group.id && membership.status === 'ACTIVE'
    ));
    const pendingMembership = latestMemberships.find((membership) => (
      membership.groupId === group.id && membership.status === 'PENDING'
    ));
    const membershipStatus = activeMembership?.status || pendingMembership?.status || 'NONE';

    if (!activeMembership) {
      setLoadError(pendingMembership
        ? 'החשבון שלך עדיין ממתין לאישור מנהל הקבוצה.'
        : 'רק חברים פעילים בקבוצה יכולים לשמור ניחושים.');
      return;
    }

    const prediction = getPrediction(match.id);
    if (prediction.scoreA === null || prediction.scoreB === null) return;

    if (!getDeadline(match)) {
      setLoadError('לא ניתן לשמור כי פרטי המשחק לא נטענו. רענן את העמוד ונסה שוב.');
      return;
    }

    if (isLockedByDeadline(match, now)) {
      setLoadError('מועד הניחוש למשחק זה הסתיים.');
      return;
    }

    setSaving((current) => ({ ...current, [match.id]: true }));
    setLoadError(null);

    try {
      const savedPrediction = await predictionService.savePrediction({
        userId: currentUser.uid ?? currentUser.id,
        groupId: group.id,
        match,
        homeScorePrediction: prediction.scoreA,
        awayScorePrediction: prediction.scoreB,
        membershipStatus,
      });
      setPredictions((current) => {
        const exists = current.some((item) => item.matchId === match.id);
        return exists
          ? current.map((item) => item.matchId === match.id ? savedPrediction : item)
          : [...current, savedPrediction];
      });
      setSaved((current) => ({ ...current, [match.id]: true }));
      setLoadError('הניחוש נשמר בהצלחה.');
      setTimeout(() => setSaved((current) => ({ ...current, [match.id]: false })), 2500);
    } catch (error) {
      if (error instanceof PredictionSaveError && error.code === 'deadline-expired') {
        setLoadError('מועד הניחוש למשחק זה הסתיים.');
      } else if (error instanceof PredictionSaveError && (error.code === 'match-not-loaded' || error.code === 'match-deadline-missing')) {
        setLoadError('לא ניתן לשמור כי פרטי המשחק לא נטענו. רענן את העמוד ונסה שוב.');
      } else {
        const firebaseError = error as { code?: string };
        setLoadError(firebaseError.code === 'permission-denied'
          ? 'לא ניתן לשמור את הניחוש בגלל הרשאות. רענן את העמוד ונסה שוב.'
          : 'לא ניתן לשמור את הניחוש. רענן את העמוד ונסה שוב.');
      }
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
      return { value: 'upcoming' as const, label: 'עתידיים', variant: 'warning' as const, disabled: true };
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
    const canSave = hasGroupMembership && !status.disabled && pred.scoreA !== null && pred.scoreB !== null;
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
          {!hasGroupMembership && hasPendingGroupMembership && (
            <p style={{ color: 'var(--color-warning)', fontSize: 'var(--font-size-xs)', textAlign: 'center' }}>
              החשבון שלך עדיין ממתין לאישור מנהל הקבוצה.
            </p>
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
        קבוצת {group.name} · 104 משחקים, נעילת ניחוש לפי מועד פתיחת המשחק, ומידע רקע מקומי ללא חיבור API חיצוני.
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

      {!canViewGroupContent && (
        <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(255,170,0,0.08)' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            רק חברים פעילים בקבוצת {group.name} יכולים לצפות בניחושים של הקבוצה.
          </p>
        </Card>
      )}

      {loadError && (
        <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(255,170,0,0.08)' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{loadError}</p>
        </Card>
      )}

      {!canViewGroupContent ? null : loading ? (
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

  const progress = Math.max(0, Math.min(100, Math.round((countdown.totalMinutes / countdown.totalInitialMinutes) * 100)));

  return (
    <Card style={{ padding: 'var(--space-2) var(--space-3)', marginBottom: 'var(--space-3)', background: 'rgba(255,255,255,0.04)' }}>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginBottom: 'var(--space-2)' }}>נסגר בעוד</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-2)' }}>
        <TimerBox value={countdown.days} label="ימים" />
        <TimerBox value={countdown.hours} label="שעות" />
        <TimerBox value={countdown.minutes} label="דקות" />
      </div>
      <div aria-hidden="true" style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginTop: 'var(--space-2)' }}>
        <div style={{ width: `${progress}%`, height: '100%', borderRadius: 999, background: 'var(--gradient-green)' }} />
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
  const [crowdInsight, setCrowdInsight] = useState<CrowdPredictionInsight | null>(null);
  const homeIntel = getTeamIntelligence(match.teamA.name);
  const awayIntel = getTeamIntelligence(match.teamB.name);
  const headToHead = getHeadToHeadSummary(match.teamA.name, match.teamB.name);
  const recentMeetings = getRecentMeetings(match.teamA.name, match.teamB.name);

  useEffect(() => {
    let active = true;
    void crowdPredictionService.getCrowdPrediction(match)
      .then((insight) => {
        if (active) setCrowdInsight(insight);
      });
    return () => { active = false; };
  }, [match]);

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
      <InfoRow label="משמעות המשחק" value={getMatchImportance(match)} />
      <CrowdWisdomBlock match={match} insight={crowdInsight} />
      <TeamIntelligenceBlock team={match.teamA} intelligence={homeIntel} />
      <TeamIntelligenceBlock team={match.teamB} intelligence={awayIntel} />
      <HeadToHeadBlock summary={headToHead} meetings={recentMeetings} />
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
          <InfoRow label="FIFA ranking" value={intelligence.fifaRanking ? `מקום ${intelligence.fifaRanking}` : 'מידע מקומי מוגבל'} />
          <FormVisual lastFive={intelligence.lastFive} teamName={team.name} />
          <KeyPlayersBlock teamName={team.name} />
          <InfoRow label="שערי זכות" value={intelligence.goalsFor !== null ? String(intelligence.goalsFor) : 'מידע מקומי מוגבל'} />
          <InfoRow label="שערי חובה" value={intelligence.goalsAgainst !== null ? String(intelligence.goalsAgainst) : 'מידע מקומי מוגבל'} />
        </div>
      )}
    </div>
  );
};

const FormVisual: React.FC<{ lastFive: string[]; teamName: string }> = ({ lastFive, teamName }) => {
  const tokens = getFormTokens(lastFive, teamName);

  return (
    <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginBottom: 6 }}>5 משחקים אחרונים</p>
      {tokens.length > 0 ? (
        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}>
          {tokens.map((token, index) => (
            <span
              key={`${token}-${index}`}
              title={FORM_LABELS[token].label}
              aria-label={FORM_LABELS[token].label}
              style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                background: FORM_LABELS[token].color,
                border: token === 'D' ? '1px solid rgba(255,255,255,0.55)' : 'none',
                display: 'inline-block',
              }}
            />
          ))}
          <span style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>ירוק ניצחון · לבן תיקו · אדום הפסד</span>
        </div>
      ) : (
        <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>מידע מקומי מוגבל</p>
      )}
    </div>
  );
};

const KeyPlayersBlock: React.FC<{ teamName: string }> = ({ teamName }) => {
  const players = KEY_PLAYERS[teamName];

  return (
    <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginBottom: 6 }}>שחקני מפתח</p>
      {players ? (
        <div style={{ display: 'grid', gap: 4 }}>
          <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>שחקן מפתח: {players.keyPlayer}</p>
          <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>מלך שערים/איום מרכזי: {players.topScorer}</p>
          <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>שחקן בולט: {players.standout}</p>
        </div>
      ) : (
        <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>מידע מקומי מוגבל</p>
      )}
    </div>
  );
};

const HeadToHeadBlock: React.FC<{ summary: string; meetings: string[] }> = ({ summary, meetings }) => (
  <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
    <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginBottom: 6 }}>ראש בראש</p>
    <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.5, marginBottom: meetings.length ? 'var(--space-2)' : 0 }}>
      {summary}
    </p>
    {meetings.slice(0, 3).map((meeting) => (
      <p key={meeting} style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.5 }}>
        {meeting}
      </p>
    ))}
  </div>
);

const CrowdWisdomBlock: React.FC<{ match: Match; insight: CrowdPredictionInsight | null }> = ({ match, insight }) => {
  const rows = [
    { label: `ניצחון ${getTeamLabel(match.teamA)}`, value: insight?.homeWinPercentage ?? 0 },
    { label: 'תיקו', value: insight?.drawPercentage ?? 0 },
    { label: `ניצחון ${getTeamLabel(match.teamB)}`, value: insight?.awayWinPercentage ?? 0 },
  ];

  return (
    <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginBottom: 6 }}>חוכמת הקהל</p>
      {(insight?.totalPredictions ?? 0) === 0 ? (
        <p style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>הנתון יופיע לאחר שיישמרו ניחושים למשחק.</p>
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          {rows.map((row) => (
            <div key={row.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)', marginBottom: 4 }}>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)' }}>{row.label}</span>
                <span style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-xs)', fontWeight: 800 }}>{row.value}%</span>
              </div>
              <div style={{ height: 7, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div style={{ width: `${row.value}%`, height: '100%', background: 'var(--gradient-green)' }} />
              </div>
            </div>
          ))}
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>
            מבוסס על {insight?.totalPredictions} ניחושים שמורים.
          </p>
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

