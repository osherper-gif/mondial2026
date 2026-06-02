export type MatchStatus = 'upcoming' | 'open' | 'locked' | 'finished';

export type Stage = 'group' | 'round16' | 'quarter' | 'semi' | 'final';

export interface Team {
  code: string;
  name: string;
  flag: string;
}

export interface Match {
  id: string;
  teamA: Team;
  teamB: Team;
  dateTime: string;
  status: MatchStatus;
  stage: Stage;
  scoreA?: number;
  scoreB?: number;
  venue: string;
}
