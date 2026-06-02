export interface Prediction {
  matchId: string;
  userId: string;
  scoreA: number | null;
  scoreB: number | null;
  savedAt?: string;
}
