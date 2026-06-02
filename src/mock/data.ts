import type { User, Match, Prediction, Group, LeaderboardEntry } from '../types';
import { WORLD_CUP_2026_MATCHES } from '../data/tournament2026';

export const MOCK_GROUP: Group = {
  id: 'sigmabit',
  name: 'סיגמאביט',
  adminId: 'u1',
  memberIds: ['u1','u2','u3','u4','u5','u6','u7','u8'],
};

export const MOCK_USERS: User[] = [
  { id:'u1', firstName:'יובל',   lastName:'כהן',    phone:'050-1111111', email:'yuval@sigmabit.co.il',  photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=yuval',   role:'group_admin', groupId:'sigmabit', score:142, rank:1, exactPredictions:8,  correctWinner:18, rankChange:2,  approved:true },
  { id:'u2', firstName:'מיכל',   lastName:'לוי',    phone:'052-2222222', email:'michal@sigmabit.co.il', photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=michal',  role:'user',        groupId:'sigmabit', score:130, rank:2, exactPredictions:7,  correctWinner:16, rankChange:0,  approved:true },
  { id:'u3', firstName:'אלון',   lastName:'ברק',    phone:'054-3333333', email:'alon@sigmabit.co.il',   photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=alon',    role:'user',        groupId:'sigmabit', score:118, rank:3, exactPredictions:5,  correctWinner:15, rankChange:-1, approved:true },
  { id:'u4', firstName:'נועה',   lastName:'שפירא',  phone:'058-4444444', email:'noa@sigmabit.co.il',    photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=noa',     role:'user',        groupId:'sigmabit', score:105, rank:4, exactPredictions:6,  correctWinner:12, rankChange:1,  approved:true },
  { id:'u5', firstName:'דניאל',  lastName:'גולן',   phone:'050-5555555', email:'daniel@sigmabit.co.il', photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=daniel',  role:'user',        groupId:'sigmabit', score:98,  rank:5, exactPredictions:4,  correctWinner:14, rankChange:-2, approved:true },
  { id:'u6', firstName:'שירה',   lastName:'אביבי',  phone:'052-6666666', email:'shira@sigmabit.co.il',  photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=shira',   role:'user',        groupId:'sigmabit', score:87,  rank:6, exactPredictions:3,  correctWinner:13, rankChange:0,  approved:true },
  { id:'u7', firstName:'עמית',   lastName:'רוזן',   phone:'054-7777777', email:'amit@sigmabit.co.il',   photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=amit',    role:'user',        groupId:'sigmabit', score:72,  rank:7, exactPredictions:2,  correctWinner:11, rankChange:3,  approved:true },
  { id:'u8', firstName:'תמר',    lastName:'כץ',     phone:'058-8888888', email:'tamar@sigmabit.co.il',  photoURL:'https://api.dicebear.com/7.x/avataaars/svg?seed=tamar',   role:'user',        groupId:'sigmabit', score:60,  rank:8, exactPredictions:1,  correctWinner:10, rankChange:-1, approved:false },
];

export const MOCK_CURRENT_USER: User = MOCK_USERS[0];

export const MOCK_MATCHES: Match[] = WORLD_CUP_2026_MATCHES;

export const MOCK_PREDICTIONS: Prediction[] = [
  { matchId:'M001', userId:'u1', scoreA:1, scoreB:2, savedAt:'2026-06-11T18:00:00' },
  { matchId:'M002', userId:'u1', scoreA:2, scoreB:1, savedAt:'2026-06-11T19:00:00' },
  { matchId:'M003', userId:'u1', scoreA:2, scoreB:0, savedAt:'2026-06-12T10:00:00' },
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = MOCK_USERS
  .filter(u => u.approved)
  .sort((a, b) => b.score - a.score)
  .map((user, i) => ({
    user,
    score: user.score,
    rank: i + 1,
    exactPredictions: user.exactPredictions,
    correctWinner: user.correctWinner,
    rankChange: user.rankChange,
  }));

export const OPENING_MATCH_DATE = new Date(WORLD_CUP_2026_MATCHES[0].kickoffAt || WORLD_CUP_2026_MATCHES[0].dateTime);
