export interface Prediction {
  id?: string;
  matchId: string;
  userId: string;
  groupId?: string;
  scoreA: number | null;
  scoreB: number | null;
  homeScorePrediction?: number | null;
  awayScorePrediction?: number | null;
  createdAt?: string;
  updatedAt?: string;
  lockedAt?: string;
  status?: 'ACTIVE' | 'LOCKED';
  savedAt?: string;
}
