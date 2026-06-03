import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { SCORING_RULES } from '../config/scoringRules';
import type { Match, Prediction } from '../types';
import { MOCK_PREDICTIONS } from '../mock/data';
import { firebaseDb } from './firebase';
import { matchService } from './matchService';
import { userService } from './userService';

export interface ScoreRecord {
  id: string;
  userId: string;
  groupId: string;
  matchId: string;
  winnerPoints: number;
  drawPoints: number;
  goalDifferencePoints: number;
  exactScorePoints: number;
  advancementPoints: number;
  totalPoints: number;
  calculatedAt: string;
}

export interface PersistedLeaderboardEntry {
  id: string;
  groupId: string;
  userId: string;
  userDisplayName?: string;
  userEmail?: string;
  userPhotoUrl?: string;
  totalPoints: number;
  exactPredictions: number;
  correctWinners: number;
  correctDraws: number;
  rank: number;
  updatedAt: string;
}

const DEFAULT_GROUP_ID = 'sigmabit';

const getScoreId = (userId: string, matchId: string) => `${userId}_${matchId}`;
const getLeaderboardId = (groupId: string, userId: string) => `${groupId}_${userId}`;

const withoutUndefined = <T extends Record<string, unknown>>(value: T): T => (
  Object.fromEntries(Object.entries(value).filter(([, nestedValue]) => nestedValue !== undefined)) as T
);

const isFiniteScore = (value: unknown): value is number => (
  typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= 0
);

const getActualScores = (match: Match) => ({
  home: match.homeScore ?? match.scoreA,
  away: match.awayScore ?? match.scoreB,
});

const getPredictionScores = (prediction: Prediction) => ({
  home: prediction.homeScorePrediction ?? prediction.scoreA,
  away: prediction.awayScorePrediction ?? prediction.scoreB,
});

const getWinnerSide = (homeScore: number, awayScore: number): 'home' | 'away' | 'draw' => {
  if (homeScore === awayScore) return 'draw';
  return homeScore > awayScore ? 'home' : 'away';
};

const getPredictedWinnerTeamId = (match: Match, prediction: Prediction): string | null => {
  const predicted = getPredictionScores(prediction);
  if (!isFiniteScore(predicted.home) || !isFiniteScore(predicted.away)) return null;

  const winnerSide = getWinnerSide(predicted.home, predicted.away);
  if (winnerSide === 'draw') return null;
  return winnerSide === 'home' ? match.teamA.code : match.teamB.code;
};

const hasResult = (match: Match): boolean => {
  const actual = getActualScores(match);
  return isFiniteScore(actual.home) && isFiniteScore(actual.away);
};

const toScoreRecord = (match: Match, prediction: Prediction, groupId = DEFAULT_GROUP_ID): ScoreRecord => {
  const actual = getActualScores(match);
  const predicted = getPredictionScores(prediction);

  if (!isFiniteScore(actual.home) || !isFiniteScore(actual.away)) {
    throw new Error(`Match ${match.id} does not have a valid result`);
  }

  if (!isFiniteScore(predicted.home) || !isFiniteScore(predicted.away)) {
    throw new Error(`Prediction ${prediction.id || prediction.matchId} does not have a valid score`);
  }

  const actualWinner = getWinnerSide(actual.home, actual.away);
  const predictedWinner = getWinnerSide(predicted.home, predicted.away);
  const actualDifference = actual.home - actual.away;
  const predictedDifference = predicted.home - predicted.away;
  const exactScore = actual.home === predicted.home && actual.away === predicted.away;
  const predictedWinnerTeamId = getPredictedWinnerTeamId(match, prediction);

  const winnerPoints = actualWinner !== 'draw' && predictedWinner === actualWinner ? SCORING_RULES.winner : 0;
  const drawPoints = actualWinner === 'draw' && predictedWinner === 'draw' ? SCORING_RULES.draw : 0;
  const goalDifferencePoints = actualDifference === predictedDifference ? SCORING_RULES.goalDifference : 0;
  const exactScorePoints = exactScore ? SCORING_RULES.exactScore : 0;
  const advancementPoints = match.qualifiedTeamId && predictedWinnerTeamId === match.qualifiedTeamId
    ? SCORING_RULES.advancement
    : 0;

  const totalPoints = winnerPoints + drawPoints + goalDifferencePoints + exactScorePoints + advancementPoints;

  return {
    id: getScoreId(prediction.userId, match.id),
    userId: prediction.userId,
    groupId: prediction.groupId || groupId,
    matchId: match.id,
    winnerPoints,
    drawPoints,
    goalDifferencePoints,
    exactScorePoints,
    advancementPoints,
    totalPoints,
    calculatedAt: new Date().toISOString(),
  };
};

const getPredictionsForMatch = async (matchId: string): Promise<Prediction[]> => {
  if (!firebaseDb) {
    return MOCK_PREDICTIONS.filter((prediction) => prediction.matchId === matchId);
  }

  const predictionsQuery = query(collection(firebaseDb, 'predictions'), where('matchId', '==', matchId));
  const snapshot = await getDocs(predictionsQuery);
  return snapshot.docs.map((predictionDoc) => predictionDoc.data() as Prediction);
};

const saveScores = async (scores: ScoreRecord[]): Promise<void> => {
  if (!firebaseDb || scores.length === 0) {
    console.log('score documents created', { count: 0, documentIds: [] });
    return;
  }

  const db = firebaseDb;
  const batch = writeBatch(db);
  scores.forEach((score) => {
    batch.set(doc(db, 'scores', score.id), withoutUndefined(score as ScoreRecord & Record<string, unknown>), { merge: true });
  });
  await batch.commit();
  console.log('score documents created', {
    count: scores.length,
    documentIds: scores.map((score) => score.id),
  });
};

const getScoresForGroup = async (groupId: string): Promise<ScoreRecord[]> => {
  if (!firebaseDb) return [];

  const scoresQuery = query(collection(firebaseDb, 'scores'), where('groupId', '==', groupId));
  const snapshot = await getDocs(scoresQuery);
  return snapshot.docs.map((scoreDoc) => scoreDoc.data() as ScoreRecord);
};

const getUserDisplayData = async (userId: string): Promise<{ userDisplayName: string; userEmail?: string; userPhotoUrl?: string }> => {
  const profile = await userService.getUserProfile(userId).catch(() => null);
  const fallbackName = `\u05de\u05e9\u05ea\u05de\u05e9 ${userId.slice(0, 8)}`;
  if (!profile) {
    return { userDisplayName: fallbackName };
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  return {
    userDisplayName: fullName || profile.googleEmail || profile.googleDisplayName || fallbackName,
    userEmail: profile.googleEmail || undefined,
    userPhotoUrl: profile.googlePhotoUrl || undefined,
  };
};

export const calculateMatchScore = (match: Match, prediction: Prediction, groupId = DEFAULT_GROUP_ID): ScoreRecord => (
  toScoreRecord(match, prediction, groupId)
);

export const scoringService = {
  calculateMatchScore,

  calculatePredictionScore(prediction: Prediction, match: Match, groupId = DEFAULT_GROUP_ID): ScoreRecord {
    return calculateMatchScore(match, prediction, groupId);
  },

  async calculateLeaderboard(groupId = DEFAULT_GROUP_ID): Promise<PersistedLeaderboardEntry[]> {
    const scores = await getScoresForGroup(groupId);
    const totals = new Map<string, Omit<PersistedLeaderboardEntry, 'id' | 'rank' | 'updatedAt'>>();

    scores.forEach((score) => {
      const current = totals.get(score.userId) || {
        groupId,
        userId: score.userId,
        totalPoints: 0,
        exactPredictions: 0,
        correctWinners: 0,
        correctDraws: 0,
      };

      current.totalPoints += score.totalPoints;
      current.exactPredictions += score.exactScorePoints > 0 ? 1 : 0;
      current.correctWinners += score.winnerPoints > 0 || score.advancementPoints > 0 ? 1 : 0;
      current.correctDraws += score.drawPoints > 0 ? 1 : 0;
      totals.set(score.userId, current);
    });

    const ranked = Array.from(totals.values())
      .sort((a, b) => (
        b.totalPoints - a.totalPoints
        || b.exactPredictions - a.exactPredictions
        || b.correctWinners - a.correctWinners
        || a.userId.localeCompare(b.userId)
      ));

    const now = new Date().toISOString();
    return Promise.all(ranked.map(async (entry, index) => ({
      id: getLeaderboardId(groupId, entry.userId),
      ...entry,
      ...(await getUserDisplayData(entry.userId)),
      rank: index + 1,
      updatedAt: now,
    })));
  },

  async recalculateGroupLeaderboard(groupId = DEFAULT_GROUP_ID): Promise<PersistedLeaderboardEntry[]> {
    const leaderboard = await this.calculateLeaderboard(groupId);
    if (!firebaseDb || leaderboard.length === 0) {
      console.log('leaderboard updated', { count: leaderboard.length, documentIds: [] });
      return leaderboard;
    }

    const db = firebaseDb;
    const batch = writeBatch(db);
    leaderboard.forEach((entry) => {
      batch.set(doc(db, 'leaderboards', entry.id), withoutUndefined(entry as PersistedLeaderboardEntry & Record<string, unknown>), { merge: true });
    });
    await batch.commit();
    console.log('leaderboard updated', {
      count: leaderboard.length,
      documentIds: leaderboard.map((entry) => entry.id),
    });
    return leaderboard;
  },

  async repairLeaderboardDisplayNames(groupId = DEFAULT_GROUP_ID): Promise<{ updated: number; documentIds: string[] }> {
    if (!firebaseDb) return { updated: 0, documentIds: [] };

    const leaderboardQuery = query(collection(firebaseDb, 'leaderboards'), where('groupId', '==', groupId));
    const snapshot = await getDocs(leaderboardQuery);
    const batch = writeBatch(firebaseDb);
    const documentIds: string[] = [];

    for (const leaderboardDoc of snapshot.docs) {
      const entry = leaderboardDoc.data() as PersistedLeaderboardEntry;
      const displayData = await getUserDisplayData(entry.userId);
      batch.set(doc(firebaseDb, 'leaderboards', leaderboardDoc.id), withoutUndefined({
        ...entry,
        ...displayData,
        updatedAt: new Date().toISOString(),
      } as PersistedLeaderboardEntry & Record<string, unknown>), { merge: true });
      documentIds.push(leaderboardDoc.id);
    }

    if (documentIds.length > 0) {
      await batch.commit();
    }

    return { updated: documentIds.length, documentIds };
  },

  async cleanupStagingTestScoringArtifacts(groupId = DEFAULT_GROUP_ID, testMatchId = 'M001'): Promise<{
    scoresDeleted: number;
    leaderboardsDeleted: number;
    matchReset: boolean;
    scoreDocumentIds: string[];
    leaderboardDocumentIds: string[];
  }> {
    if (!firebaseDb) {
      return { scoresDeleted: 0, leaderboardsDeleted: 0, matchReset: false, scoreDocumentIds: [], leaderboardDocumentIds: [] };
    }

    const scoresSnapshot = await getDocs(query(collection(firebaseDb, 'scores'), where('groupId', '==', groupId)));
    const leaderboardSnapshot = await getDocs(query(collection(firebaseDb, 'leaderboards'), where('groupId', '==', groupId)));
    const scoreDocumentIds = scoresSnapshot.docs.map((scoreDoc) => scoreDoc.id);
    const leaderboardDocumentIds = leaderboardSnapshot.docs.map((leaderboardDoc) => leaderboardDoc.id);

    await Promise.all([
      ...scoresSnapshot.docs.map((scoreDoc) => deleteDoc(scoreDoc.ref)),
      ...leaderboardSnapshot.docs.map((leaderboardDoc) => deleteDoc(leaderboardDoc.ref)),
    ]);

    const match = await matchService.getMatch(testMatchId);
    if (match) {
      await setDoc(doc(firebaseDb, 'matches', testMatchId), withoutUndefined({
        ...match,
        matchId: testMatchId,
        status: 'SCHEDULED',
        homeScore: null,
        awayScore: null,
        scoreA: null,
        scoreB: null,
        winnerTeamId: null,
        qualifiedTeamId: null,
        sourceUpdatedAt: new Date().toISOString(),
        dataSource: 'manual',
      } as unknown as Record<string, unknown>), { merge: true });
    }

    return {
      scoresDeleted: scoreDocumentIds.length,
      leaderboardsDeleted: leaderboardDocumentIds.length,
      matchReset: Boolean(match),
      scoreDocumentIds,
      leaderboardDocumentIds,
    };
  },

  async recalculateScoresForMatch(match: Match, groupId = DEFAULT_GROUP_ID): Promise<ScoreRecord[]> {
    console.log('score calculation started', {
      groupId,
      matchId: match.id,
      status: match.status,
      homeScore: match.homeScore ?? match.scoreA,
      awayScore: match.awayScore ?? match.scoreB,
    });

    if (!hasResult(match)) {
      console.log('score documents created', { count: 0, documentIds: [], reason: 'match-result-missing' });
      return [];
    }

    const predictions = await getPredictionsForMatch(match.id);
    console.log('score calculation started', {
      groupId,
      matchId: match.id,
      predictionsFound: predictions.length,
    });
    const scores = predictions
      .filter((prediction) => (prediction.groupId || groupId) === groupId)
      .map((prediction) => calculateMatchScore(match, prediction, groupId));

    await saveScores(scores);
    return scores;
  },

  async recalculateScoresForFinishedMatches(groupId = DEFAULT_GROUP_ID): Promise<number> {
    const matches = await matchService.getMatches();
    const finishedMatches = matches.filter((match) => (
      hasResult(match) && ['FINISHED', 'SCORED', 'finished', 'scored'].includes(String(match.status))
    ));

    let scoreCount = 0;
    for (const match of finishedMatches) {
      const scores = await this.recalculateScoresForMatch(match, groupId);
      scoreCount += scores.length;
    }

    await this.recalculateGroupLeaderboard(groupId);
    return scoreCount;
  },

  async updateMatchResult(match: Match, groupId = DEFAULT_GROUP_ID): Promise<{ scoresCalculated: number; leaderboardRows: number }> {
    try {
      console.log('score calculation started', {
        action: 'updateMatchResult',
        groupId,
        matchId: match.id,
      });
      await matchService.updateMatch(match);
      const scores = await this.recalculateScoresForMatch(match, groupId);
      const leaderboard = await this.recalculateGroupLeaderboard(groupId);
      return {
        scoresCalculated: scores.length,
        leaderboardRows: leaderboard.length,
      };
    } catch (error) {
      console.error('score engine failed', error);
      throw error;
    }
  },
};
