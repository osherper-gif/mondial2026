import React, { useEffect, useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import type { Match, PersistedMatchStatus, Team } from '../domain/match';
import { WORLD_CUP_2026_MATCHES } from '../data/tournament2026';
import { DEFAULT_SIGMABIT_GROUP } from '../services/groupService';
import { matchService } from '../services/matchService';
import { scoringService } from '../services/scoringService';

const STATUS_OPTIONS: PersistedMatchStatus[] = ['SCHEDULED', 'LOCKED', 'LIVE', 'FINISHED', 'SCORED'];

const getTeamLabel = (team: Team) => /^Winner |^Loser |^TBD$/.test(team.name)
  ? 'זהות הנבחרת תיקבע בהמשך'
  : (team.displayNameHe || team.name);

const getStatusVariant = (status: Match['status']) => {
  if (status === 'LIVE') return 'warning';
  if (status === 'FINISHED' || status === 'SCORED') return 'info';
  if (status === 'LOCKED') return 'muted';
  return 'success';
};

export const SuperAdminPage: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [scores, setScores] = useState<Record<string, { home: string; away: string }>>({});
  const [loading, setLoading] = useState(true);
  const [busyMatchId, setBusyMatchId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [calculating, setCalculating] = useState(false);

  const loadMatches = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const nextMatches = await matchService.getMatches();
      setMatches(nextMatches);
    } catch {
      setNotice('לא ניתן לטעון את המשחקים כרגע.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMatches();
  }, []);

  const handleImportMatches = async () => {
    setImporting(true);
    setNotice(null);
    try {
      const count = await matchService.importTournamentMatches(WORLD_CUP_2026_MATCHES);
      await loadMatches();
      setNotice(count > 0 ? `סונכרנו ${count} משחקים ל-Firestore.` : 'סנכרון המשחקים זמין רק כאשר Firebase מוגדר.');
    } catch {
      setNotice('סנכרון המשחקים נכשל. ודא שאתה Super Admin בסביבת Staging.');
    } finally {
      setImporting(false);
    }
  };

  const handleStatusChange = async (match: Match, status: PersistedMatchStatus) => {
    const nextMatch: Match = {
      ...match,
      status,
      sourceUpdatedAt: new Date().toISOString(),
      dataSource: 'manual',
    };

    setBusyMatchId(match.id);
    setNotice(null);
    try {
      await matchService.updateMatch(nextMatch);
      setMatches((current) => current.map((item) => item.id === match.id ? nextMatch : item));
      setNotice('סטטוס המשחק נשמר.');
    } catch {
      setNotice('לא ניתן לשמור סטטוס כרגע.');
    } finally {
      setBusyMatchId(null);
    }
  };

  const handleSaveResult = async (match: Match) => {
    const score = scores[match.id];
    if (!score) return;

    const homeScore = Number(score.home);
    const awayScore = Number(score.away);
    if (!Number.isInteger(homeScore) || !Number.isInteger(awayScore) || homeScore < 0 || awayScore < 0) {
      setNotice('יש להזין תוצאה תקינה לשתי הנבחרות.');
      return;
    }

    const winnerTeamId = homeScore === awayScore
      ? undefined
      : homeScore > awayScore ? match.teamA.code : match.teamB.code;
    const nextMatch: Match = {
      ...match,
      homeScore,
      awayScore,
      scoreA: homeScore,
      scoreB: awayScore,
      winnerTeamId,
      qualifiedTeamId: winnerTeamId,
      status: 'SCORED',
      dataSource: 'manual',
      sourceUpdatedAt: new Date().toISOString(),
    };

    setBusyMatchId(match.id);
    setNotice(null);
    try {
      const result = await scoringService.updateMatchResult(nextMatch, DEFAULT_SIGMABIT_GROUP.id);
      setMatches((current) => current.map((item) => item.id === match.id ? nextMatch : item));
      setNotice(`התוצאה נשמרה. חושבו ${result.scoresCalculated} רשומות ניקוד ועודכנו ${result.leaderboardRows} שורות דירוג.`);
    } catch {
      setNotice('לא ניתן לשמור תוצאה או לחשב ניקוד כרגע.');
    } finally {
      setBusyMatchId(null);
    }
  };

  const handleRecalculateScores = async () => {
    setCalculating(true);
    setNotice(null);
    try {
      const count = await scoringService.recalculateScoresForFinishedMatches(DEFAULT_SIGMABIT_GROUP.id);
      setNotice(`חישוב הניקוד הסתיים. עודכנו ${count} רשומות ניקוד.`);
    } catch {
      setNotice('חישוב הניקוד נכשל. ודא שאתה Super Admin ושקיימות תוצאות משחקים.');
    } finally {
      setCalculating(false);
    }
  };

  const handleRefreshLeaderboard = async () => {
    setCalculating(true);
    setNotice(null);
    try {
      const rows = await scoringService.recalculateGroupLeaderboard(DEFAULT_SIGMABIT_GROUP.id);
      setNotice(`הדירוג רוענן. עודכנו ${rows.length} משתתפים.`);
    } catch {
      setNotice('רענון הדירוג נכשל כרגע.');
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <h1 style={{ fontWeight: 800, fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>
          ניהול מערכת
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
          ניהול משחקים, תוצאות וניקוד בסביבת Staging.
        </p>
      </div>

      <Card style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: 4 }}>סנכרון וחישוב</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
              סנכרון 104 משחקים, חישוב ניקוד ממשחקים עם תוצאה ורענון דירוג אמיתי.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Button loading={importing} onClick={handleImportMatches}>סנכרן 104 משחקים</Button>
            <Button variant="secondary" loading={calculating} onClick={handleRecalculateScores}>חשב ניקוד</Button>
            <Button variant="ghost" loading={calculating} onClick={handleRefreshLeaderboard}>רענן דירוג</Button>
          </div>
        </div>
      </Card>

      {notice && (
        <Card style={{ marginBottom: 'var(--space-4)', background: 'rgba(79,195,247,0.08)' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{notice}</p>
        </Card>
      )}

      {loading ? (
        <Card>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>טוען משחקים...</p>
        </Card>
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {matches.map((match) => {
            const busy = busyMatchId === match.id;
            return (
              <Card key={match.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
                  <div>
                    <p style={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>
                      {match.matchId || match.id}: {match.teamA.flag} {getTeamLabel(match.teamA)} מול {match.teamB.flag} {getTeamLabel(match.teamB)}
                    </p>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 3 }}>
                      {match.roundLabel || match.stage} · {new Date(match.kickoffAt || match.dateTime).toLocaleDateString('he-IL', {
                        day: 'numeric',
                        month: 'long',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(match.status)}>{match.status}</Badge>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-2)' }}>
                  {STATUS_OPTIONS.map((status) => (
                    <Button
                      key={status}
                      size="sm"
                      variant={match.status === status ? 'primary' : 'ghost'}
                      loading={busy}
                      onClick={() => handleStatusChange(match, status)}
                    >
                      {status}
                    </Button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap', marginTop: 'var(--space-4)' }}>
                  <input
                    type="number"
                    min={0}
                    placeholder={match.homeScore !== undefined ? String(match.homeScore) : 'בית'}
                    value={scores[match.id]?.home || ''}
                    onChange={(event) => setScores((current) => ({ ...current, [match.id]: { ...current[match.id], home: event.target.value } }))}
                    style={{ width: 84, padding: 10, borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'rgba(255,255,255,0.04)', color: 'var(--color-text-primary)', textAlign: 'center' }}
                  />
                  <span style={{ color: 'var(--color-text-muted)', fontWeight: 800 }}>:</span>
                  <input
                    type="number"
                    min={0}
                    placeholder={match.awayScore !== undefined ? String(match.awayScore) : 'חוץ'}
                    value={scores[match.id]?.away || ''}
                    onChange={(event) => setScores((current) => ({ ...current, [match.id]: { ...current[match.id], away: event.target.value } }))}
                    style={{ width: 84, padding: 10, borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'rgba(255,255,255,0.04)', color: 'var(--color-text-primary)', textAlign: 'center' }}
                  />
                  <Button size="sm" loading={busy} onClick={() => handleSaveResult(match)}>
                    שמור תוצאה וחשב ניקוד
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
