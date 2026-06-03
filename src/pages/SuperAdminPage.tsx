import React, { useEffect, useState } from 'react';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { useApp } from '../app/AppContext';
import { isStaging } from '../config/appEnv';
import type { Match, PersistedMatchStatus, Team } from '../domain/match';
import { WORLD_CUP_2026_MATCHES } from '../data/tournament2026';
import { firebaseRuntimeConfig } from '../services/firebase';
import { DEFAULT_SIGMABIT_GROUP } from '../services/groupService';
import { matchService } from '../services/matchService';
import { scoringService } from '../services/scoringService';
import { stagingSimulationService, type CleanupSummary, type SimulationSummary } from '../services/stagingSimulationService';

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
  const { currentUser } = useApp();
  const [matches, setMatches] = useState<Match[]>([]);
  const [scores, setScores] = useState<Record<string, { home: string; away: string }>>({});
  const [loading, setLoading] = useState(true);
  const [busyMatchId, setBusyMatchId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [simulationBusy, setSimulationBusy] = useState(false);
  const [maintenanceBusy, setMaintenanceBusy] = useState(false);
  const [simulationSummary, setSimulationSummary] = useState<SimulationSummary | null>(null);
  const [cleanupSummary, setCleanupSummary] = useState<CleanupSummary | null>(null);

  const canShowStagingSimulation = isStaging
    && firebaseRuntimeConfig.projectId === 'mondial2026-staging'
    && (currentUser?.role === 'super_admin' || String(currentUser?.role) === 'SUPER_ADMIN');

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
      setNotice(`התוצאה נשמרה, הניקוד והדירוג עודכנו. חושבו ${result.scoresCalculated} רשומות ניקוד ועודכנו ${result.leaderboardRows} שורות דירוג.`);
    } catch (error) {
      console.error('score engine failed', error);
      const message = error instanceof Error ? error.message : 'שגיאה לא ידועה';
      setNotice(`לא ניתן לשמור תוצאה או לחשב ניקוד כרגע. ${message}`);
    } finally {
      setBusyMatchId(null);
    }
  };

  const handleRunSimulation = async () => {
    setSimulationBusy(true);
    setCleanupSummary(null);
    setNotice(null);
    try {
      const summary = await stagingSimulationService.runFullSimulation();
      setSimulationSummary(summary);
      await loadMatches();
      setNotice(summary.status === 'PASS'
        ? 'סימולציית הטורניר הסתיימה בהצלחה. ניתן לבדוק את הדירוג והנוקאאוט ואז להריץ Cleanup.'
        : 'סימולציית הטורניר הסתיימה עם כשל בבדיקות.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'סימולציית הטורניר נכשלה.');
    } finally {
      setSimulationBusy(false);
    }
  };

  const handleCleanupSimulation = async () => {
    setSimulationBusy(true);
    setNotice(null);
    try {
      const summary = await stagingSimulationService.cleanupSimulation(simulationSummary?.simulationRunId || 'manual-cleanup');
      setCleanupSummary(summary);
      await loadMatches();
      setNotice(summary.remainingSimulationDocs === 0
        ? 'Cleanup הסתיים. לא נשארו מסמכי סימולציה לריצה הזו.'
        : `Cleanup הסתיים, אך נשארו ${summary.remainingSimulationDocs} מסמכי סימולציה.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Cleanup נכשל.');
    } finally {
      setSimulationBusy(false);
    }
  };

  const handleRepairLeaderboardNames = async () => {
    setMaintenanceBusy(true);
    setNotice(null);
    try {
      const result = await scoringService.repairLeaderboardDisplayNames(DEFAULT_SIGMABIT_GROUP.id);
      setNotice(`שמות הדירוג עודכנו. עודכנו ${result.updated} רשומות.`);
    } catch (error) {
      console.error('leaderboard name repair failed', error);
      setNotice('לא ניתן לתקן את שמות הדירוג כרגע.');
    } finally {
      setMaintenanceBusy(false);
    }
  };

  const handleCleanupTestScoring = async () => {
    setMaintenanceBusy(true);
    setNotice(null);
    try {
      const result = await scoringService.cleanupStagingTestScoringArtifacts(DEFAULT_SIGMABIT_GROUP.id, 'M001');
      await loadMatches();
      setNotice(`ניקוי בדיקה הושלם. נמחקו ${result.scoresDeleted} scores ו-${result.leaderboardsDeleted} שורות דירוג. M001 ${result.matchReset ? 'אופס' : 'לא נמצא'}.`);
    } catch (error) {
      console.error('test scoring cleanup failed', error);
      setNotice('לא ניתן לנקות תוצאות וניקוד בדיקה כרגע.');
    } finally {
      setMaintenanceBusy(false);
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
            <h2 style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: 4 }}>סנכרון משחקים</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
              סנכרון 104 משחקי הטורניר. לאחר שמירת תוצאה, הניקוד והדירוג מתעדכנים אוטומטית.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Button loading={importing} onClick={handleImportMatches}>סנכרן 104 משחקים</Button>
          </div>
        </div>
      </Card>

      {canShowStagingSimulation && (
        <Card style={{ marginBottom: 'var(--space-5)', border: '1px solid rgba(255,170,0,0.35)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontWeight: 800, color: 'var(--color-warning)', marginBottom: 4 }}>
                סימולציית טורניר מלאה — Staging בלבד
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                יוצר 10 משתמשי סימולציה, 2 מנהלי קבוצה, memberships, ניחושים, תוצאות לכל 104 המשחקים, ניקוד ודירוג. כל הנתונים מסומנים עם isSimulation ו-simulationRunId.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              <Button loading={simulationBusy} onClick={handleRunSimulation}>
                הרץ סימולציה מלאה
              </Button>
              <Button
                variant="danger"
                loading={simulationBusy}
                disabled={simulationBusy}
                onClick={handleCleanupSimulation}
              >
                Cleanup
              </Button>
            </div>
          </div>

          {simulationSummary && (
            <div style={{ marginTop: 'var(--space-4)', display: 'grid', gap: 'var(--space-3)' }}>
              <Badge variant={simulationSummary.status === 'PASS' ? 'success' : 'error'}>
                {simulationSummary.status}
              </Badge>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--space-2)' }}>
                {[
                  ['משתמשים', simulationSummary.usersCreated],
                  ['מנהלי קבוצה', simulationSummary.groupAdminsCreated],
                  ['בקשות ממתינות', simulationSummary.pendingMembershipsCreated],
                  ['אושרו', simulationSummary.membershipsApproved],
                  ['ניחושים', simulationSummary.predictionsCreated],
                  ['משחקים', simulationSummary.matchesSimulated],
                  ['Scores', simulationSummary.scoresCreated],
                  ['Leaderboard', simulationSummary.leaderboardRows],
                ].map(([label, value]) => (
                  <Card key={label} style={{ padding: 'var(--space-3)' }}>
                    <strong style={{ color: 'var(--color-text-primary)' }}>{value}</strong>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>{label}</p>
                  </Card>
                ))}
              </div>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>
                simulationRunId: {simulationSummary.simulationRunId} · אלופה: {simulationSummary.championTeam}
              </p>
              <div style={{ display: 'grid', gap: 'var(--space-1)' }}>
                {simulationSummary.checks.map((check) => (
                  <p key={check} style={{ color: check.startsWith('PASS') ? 'var(--color-green-primary)' : 'var(--color-error)', fontSize: 'var(--font-size-xs)' }}>
                    {check}
                  </p>
                ))}
              </div>
            </div>
          )}

          {cleanupSummary && (
            <Card style={{ marginTop: 'var(--space-4)', background: 'rgba(0,200,81,0.08)' }}>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                Cleanup: נמחקו {cleanupSummary.usersDeleted} משתמשים, {cleanupSummary.membershipsDeleted} memberships,
                {' '}{cleanupSummary.predictionsDeleted} ניחושים, {cleanupSummary.scoresDeleted} scores,
                {' '}{cleanupSummary.leaderboardRowsDeleted} שורות דירוג, {cleanupSummary.crowdPredictionsDeleted} crowd predictions
                ו-{cleanupSummary.groupMessagesDeleted} הודעות. לפני הניקוי נמצאו {cleanupSummary.beforeSimulationDocs} מסמכי סימולציה.
                שוחזרו {cleanupSummary.matchesRestored} משחקים. נשארו {cleanupSummary.remainingSimulationDocs} מסמכי סימולציה.
              </p>
            </Card>
          )}
        </Card>
      )}

      {canShowStagingSimulation && (
        <Card style={{ marginBottom: 'var(--space-5)', border: '1px solid rgba(79,195,247,0.28)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: 4 }}>
                תחזוקת דירוג — Staging בלבד
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
                פעולות בטוחות לניקוי נתוני בדיקה ותיקון שמות בדירוג לפני Production. לא מוחק משתמשים, קבוצות, memberships או ניחושים.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              <Button loading={maintenanceBusy} onClick={handleRepairLeaderboardNames}>
                תקן שמות בדירוג
              </Button>
              <Button variant="danger" loading={maintenanceBusy} onClick={handleCleanupTestScoring}>
                נקה תוצאות וניקוד בדיקה
              </Button>
            </div>
          </div>
        </Card>
      )}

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
                    שמור תוצאה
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
