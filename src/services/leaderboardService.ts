import { MOCK_LEADERBOARD } from '../mock/data';
import type { LeaderboardEntry } from '../domain/leaderboard';

export const leaderboardService = {
  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    return [...MOCK_LEADERBOARD];
  },

  async getLeaderboardEntry(userId: string): Promise<LeaderboardEntry | null> {
    return MOCK_LEADERBOARD.find((entry) => entry.user.id === userId) ?? null;
  },
};
