export type UserRole = 'user' | 'group_admin' | 'super_admin';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  groupId: string;
  score: number;
  rank: number;
  exactPredictions: number;
  correctWinner: number;
  rankChange: number; // positive = up, negative = down
  approved: boolean;
}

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
  dateTime: string; // ISO
  status: MatchStatus;
  stage: Stage;
  scoreA?: number;
  scoreB?: number;
  venue: string;
}

export interface Prediction {
  matchId: string;
  userId: string;
  scoreA: number | null;
  scoreB: number | null;
  savedAt?: string;
}

export interface Group {
  id: string;
  name: string;
  adminId: string;
  memberIds: string[];
}

export interface LeaderboardEntry {
  user: User;
  score: number;
  rank: number;
  exactPredictions: number;
  correctWinner: number;
  rankChange: number;
}
