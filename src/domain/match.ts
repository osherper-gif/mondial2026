export type MatchStatus = 'upcoming' | 'open' | 'locked' | 'finished';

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
  venue: string;
  stadium?: string;
  city?: string;
}
