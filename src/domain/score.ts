export interface PredictionScoreBreakdown {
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
