import type { Match } from '../types';

export interface MatchResultInput {
  matchId: string;
  homeScore: number;
  awayScore: number;
  sourceUpdatedAt?: string;
  dataSource?: Match['dataSource'];
}

export interface MatchWinnerResult {
  winnerTeamId: string | null;
  isDraw: boolean;
}

export const updateMatchResult = async (
  match: Match,
  result: MatchResultInput,
): Promise<Match> => {
  const winner = determineWinner(match, result.homeScore, result.awayScore);

  return {
    ...match,
    homeScore: result.homeScore,
    awayScore: result.awayScore,
    scoreA: result.homeScore,
    scoreB: result.awayScore,
    winnerTeamId: winner.winnerTeamId || undefined,
    qualifiedTeamId: winner.winnerTeamId || undefined,
    status: 'finished',
    sourceUpdatedAt: result.sourceUpdatedAt || new Date().toISOString(),
    dataSource: result.dataSource || 'manual',
  };
};

export const determineWinner = (
  match: Match,
  homeScore: number,
  awayScore: number,
): MatchWinnerResult => {
  if (homeScore === awayScore) {
    return { winnerTeamId: null, isDraw: true };
  }

  return {
    winnerTeamId: homeScore > awayScore ? match.teamA.code : match.teamB.code,
    isDraw: false,
  };
};

export const advanceWinnerToNextMatch = async (
  _finishedMatch: Match,
  _nextMatch: Match,
): Promise<Match> => {
  throw new Error('advanceWinnerToNextMatch is planned for the tournament update phase.');
};

export const recalculateScoresForMatch = async (_matchId: string): Promise<void> => {
  throw new Error('recalculateScoresForMatch is planned for the scoring persistence phase.');
};

export const updateLeaderboard = async (_groupId: string): Promise<void> => {
  throw new Error('updateLeaderboard is planned for the leaderboard persistence phase.');
};

export const refreshMatchIntelligence = async (_matchId: string): Promise<void> => {
  throw new Error('refreshMatchIntelligence is planned for the match intelligence update phase.');
};
