import type { User } from './user';

export interface LeaderboardEntry {
  user: User;
  score: number;
  rank: number;
  exactPredictions: number;
  correctWinner: number;
  correctDraws?: number;
  rankChange: number;
}

