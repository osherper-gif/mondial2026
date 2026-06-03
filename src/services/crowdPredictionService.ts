import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import type { Match, Prediction } from '../types';
import { firebaseDb } from './firebase';

export interface CrowdPredictionInsight {
  matchId: string;
  homeWinPercentage: number;
  drawPercentage: number;
  awayWinPercentage: number;
  totalPredictions: number;
  source: 'firestore' | 'computed' | 'empty';
}

const emptyInsight = (matchId: string): CrowdPredictionInsight => ({
  matchId,
  homeWinPercentage: 0,
  drawPercentage: 0,
  awayWinPercentage: 0,
  totalPredictions: 0,
  source: 'empty',
});

const getPredictionScores = (prediction: Prediction) => ({
  home: prediction.homeScorePrediction ?? prediction.scoreA,
  away: prediction.awayScorePrediction ?? prediction.scoreB,
});

const computeCrowdInsight = (matchId: string, predictions: Prediction[]): CrowdPredictionInsight => {
  const totals = predictions.reduce((current, prediction) => {
    const score = getPredictionScores(prediction);
    if (score.home === null || score.away === null || score.home === undefined || score.away === undefined) {
      return current;
    }

    if (score.home > score.away) current.home += 1;
    else if (score.home < score.away) current.away += 1;
    else current.draw += 1;
    current.total += 1;
    return current;
  }, { home: 0, draw: 0, away: 0, total: 0 });

  if (totals.total === 0) return emptyInsight(matchId);

  return {
    matchId,
    homeWinPercentage: Math.round((totals.home / totals.total) * 100),
    drawPercentage: Math.round((totals.draw / totals.total) * 100),
    awayWinPercentage: Math.round((totals.away / totals.total) * 100),
    totalPredictions: totals.total,
    source: 'computed',
  };
};

export const crowdPredictionService = {
  async getCrowdPrediction(match: Match): Promise<CrowdPredictionInsight> {
    if (!firebaseDb) return emptyInsight(match.id);

    try {
      const persistedSnapshot = await getDoc(doc(firebaseDb, 'crowdPredictions', match.id));
      if (persistedSnapshot.exists()) {
        return persistedSnapshot.data() as CrowdPredictionInsight;
      }
    } catch {
      return emptyInsight(match.id);
    }

    try {
      const predictionsQuery = query(collection(firebaseDb, 'predictions'), where('matchId', '==', match.id));
      const snapshot = await getDocs(predictionsQuery);
      return {
        ...computeCrowdInsight(match.id, snapshot.docs.map((predictionDoc) => predictionDoc.data() as Prediction)),
        source: 'computed',
      };
    } catch {
      return emptyInsight(match.id);
    }
  },

  computeCrowdInsight,
};
