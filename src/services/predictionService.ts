import { MOCK_PREDICTIONS } from '../mock/data';
import type { Prediction } from '../domain/prediction';

export const predictionService = {
  async listPredictions(): Promise<Prediction[]> {
    return [...MOCK_PREDICTIONS];
  },

  async listPredictionsByUser(userId: string): Promise<Prediction[]> {
    return MOCK_PREDICTIONS.filter((prediction) => prediction.userId === userId);
  },

  async getPrediction(userId: string, matchId: string): Promise<Prediction | null> {
    return (
      MOCK_PREDICTIONS.find(
        (prediction) => prediction.userId === userId && prediction.matchId === matchId,
      ) ?? null
    );
  },
};
