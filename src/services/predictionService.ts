import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { MOCK_PREDICTIONS } from '../mock/data';
import type { Match, Prediction } from '../types';
import { firebaseDb } from './firebase';

const getPredictionId = (userId: string, matchId: string, groupId = 'sigmabit') => (
  groupId === 'sigmabit' ? `${userId}_${matchId}` : `${groupId}_${userId}_${matchId}`
);

export class PredictionSaveError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'PredictionSaveError';
    this.code = code;
  }
}

const normalizePrediction = (prediction: Prediction): Prediction => ({
  ...prediction,
  id: prediction.id || getPredictionId(prediction.userId, prediction.matchId),
  scoreA: prediction.scoreA ?? prediction.homeScorePrediction ?? null,
  scoreB: prediction.scoreB ?? prediction.awayScorePrediction ?? null,
  homeScorePrediction: prediction.homeScorePrediction ?? prediction.scoreA ?? null,
  awayScorePrediction: prediction.awayScorePrediction ?? prediction.scoreB ?? null,
  status: prediction.status || 'ACTIVE',
});

const withoutUndefined = <T extends Record<string, unknown>>(value: T): T => (
  Object.fromEntries(Object.entries(value).filter(([, nestedValue]) => nestedValue !== undefined)) as T
);

export const canEditPrediction = (match: Pick<Match, 'predictionDeadlineAt' | 'kickoffAt' | 'dateTime'>, now = new Date()): boolean => {
  const deadlineIso = match.predictionDeadlineAt || match.kickoffAt || match.dateTime;
  const deadline = new Date(deadlineIso);
  if (Number.isNaN(deadline.getTime())) return false;
  return now.getTime() < deadline.getTime();
};

export const predictionService = {
  async listPredictions(): Promise<Prediction[]> {
    if (!firebaseDb) {
      return MOCK_PREDICTIONS.map(normalizePrediction);
    }

    const snapshot = await getDocs(collection(firebaseDb, 'predictions'));
    return snapshot.docs.map((predictionDoc) => normalizePrediction(predictionDoc.data() as Prediction));
  },

  async listPredictionsByUser(userId: string): Promise<Prediction[]> {
    return this.getPredictionsForUser(userId);
  },

  async getPrediction(userId: string, matchId: string): Promise<Prediction | null> {
    if (!firebaseDb) {
      const prediction = MOCK_PREDICTIONS.find(
        (item) => item.userId === userId && item.matchId === matchId,
      );
      return prediction ? normalizePrediction(prediction) : null;
    }

    const predictionId = getPredictionId(userId, matchId);
    const snapshot = await getDoc(doc(firebaseDb, 'predictions', predictionId));
    return snapshot.exists() ? normalizePrediction(snapshot.data() as Prediction) : null;
  },

  async getPredictionsForUser(userId: string): Promise<Prediction[]> {
    if (!firebaseDb) {
      return MOCK_PREDICTIONS
        .filter((prediction) => prediction.userId === userId)
        .map(normalizePrediction);
    }

    const predictionsQuery = query(collection(firebaseDb, 'predictions'), where('userId', '==', userId));
    const snapshot = await getDocs(predictionsQuery);
    return snapshot.docs.map((predictionDoc) => normalizePrediction(predictionDoc.data() as Prediction));
  },

  async savePrediction(params: {
    userId: string;
    groupId: string;
    match: Match;
    homeScorePrediction: number;
    awayScorePrediction: number;
    membershipStatus?: string;
  }): Promise<Prediction> {
    const predictionId = getPredictionId(params.userId, params.match.id, params.groupId);
    const now = new Date().toISOString();
    const isEditable = canEditPrediction(params.match);

    if (!params.match?.id) {
      throw new PredictionSaveError('match-not-loaded', 'Match details are incomplete.');
    }

    if (!params.match.predictionDeadlineAt && !params.match.kickoffAt && !params.match.dateTime) {
      throw new PredictionSaveError('match-deadline-missing', 'Match deadline is missing.');
    }

    if (!isEditable) {
      throw new PredictionSaveError('deadline-expired', 'Prediction deadline has passed.');
    }

    const prediction: Prediction = {
      id: predictionId,
      userId: params.userId,
      groupId: params.groupId,
      matchId: params.match.id,
      scoreA: params.homeScorePrediction,
      scoreB: params.awayScorePrediction,
      homeScorePrediction: params.homeScorePrediction,
      awayScorePrediction: params.awayScorePrediction,
      createdAt: now,
      updatedAt: now,
      lockedAt: undefined,
      status: 'ACTIVE',
      savedAt: now,
    };

    if (!firebaseDb) {
      return prediction;
    }

    try {
      await setDoc(doc(firebaseDb, 'predictions', predictionId), withoutUndefined(prediction as Prediction & Record<string, unknown>), { merge: true });
    } catch (error) {
      const firebaseError = error as { code?: string; message?: string };
      console.error('savePrediction failed', {
        userId: params.userId,
        groupId: params.groupId,
        matchId: params.match.id,
        membershipStatus: params.membershipStatus,
        errorCode: firebaseError.code,
        errorMessage: firebaseError.message,
        error,
      });
      throw error;
    }

    return prediction;
  },

  async lockPrediction(userId: string, matchId: string): Promise<void> {
    if (!firebaseDb) {
      return;
    }

    await updateDoc(doc(firebaseDb, 'predictions', getPredictionId(userId, matchId)), {
      status: 'LOCKED',
      lockedAt: new Date().toISOString(),
    });
  },

  canEditPrediction,
};
