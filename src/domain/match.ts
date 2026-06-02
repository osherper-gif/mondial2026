export type MatchStatus = 'upcoming' | 'open' | 'scheduled' | 'locked' | 'live' | 'finished' | 'scored';

export type Stage = 'group' | 'round32' | 'round16' | 'quarter' | 'semi' | 'thirdPlace' | 'final';

export interface Team {
  code: string;
  name: string;
  displayNameHe?: string;
  flag: string;
}

export interface Match {
  id: string;
  matchId?: string;
  teamA: Team;
  teamB: Team;
  homeTeam?: Team;
  awayTeam?: Team;
  dateTime: string;
  kickoffAt?: string;
  predictionDeadlineAt?: string;
  status: MatchStatus;
  stage: Stage;
  group?: string;
  roundLabel?: string;
  scoreA?: number;
  scoreB?: number;
  homeScore?: number;
  awayScore?: number;
  winnerTeamId?: string;
  qualifiedTeamId?: string;
  sourceUpdatedAt?: string;
  dataSource?: 'manual' | 'mock' | 'sportsDataApi';
  venue: string;
  stadium?: string;
  city?: string;
}
