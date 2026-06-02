import type { User, Match, Prediction, Group, LeaderboardEntry } from '../types';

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

export const MOCK_MATCHES: Match[] = [
  {
    id:'m1', stage:'group', status:'finished', venue:'SoFi Stadium, לוס אנג\'לס',
    dateTime:'2026-06-11T20:00:00',
    teamA:{ code:'MEX', name:'מקסיקו',   flag:'🇲🇽' },
    teamB:{ code:'USA', name:'ארה"ב',    flag:'🇺🇸' },
    scoreA:1, scoreB:2,
  },
  {
    id:'m2', stage:'group', status:'locked', venue:'Estadio Azteca, מקסיקו סיטי',
    dateTime:'2026-06-12T18:00:00',
    teamA:{ code:'BRA', name:'ברזיל',    flag:'🇧🇷' },
    teamB:{ code:'ARG', name:'ארגנטינה', flag:'🇦🇷' },
  },
  {
    id:'m3', stage:'group', status:'open', venue:'MetLife Stadium, ניו יורק',
    dateTime:'2026-06-13T21:00:00',
    teamA:{ code:'FRA', name:'צרפת',     flag:'🇫🇷' },
    teamB:{ code:'ENG', name:'אנגליה',   flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  },
  {
    id:'m4', stage:'group', status:'open', venue:'AT&T Stadium, דאלאס',
    dateTime:'2026-06-14T00:00:00',
    teamA:{ code:'GER', name:'גרמניה',   flag:'🇩🇪' },
    teamB:{ code:'ESP', name:'ספרד',     flag:'🇪🇸' },
  },
  {
    id:'m5', stage:'group', status:'upcoming', venue:'Levi\'s Stadium, סן פרנסיסקו',
    dateTime:'2026-06-15T21:00:00',
    teamA:{ code:'POR', name:'פורטוגל',  flag:'🇵🇹' },
    teamB:{ code:'NED', name:'הולנד',    flag:'🇳🇱' },
  },
  {
    id:'m6', stage:'group', status:'upcoming', venue:'Rose Bowl, פסדינה',
    dateTime:'2026-06-16T18:00:00',
    teamA:{ code:'ITA', name:'איטליה',   flag:'🇮🇹' },
    teamB:{ code:'BEL', name:'בלגיה',    flag:'🇧🇪' },
  },
  {
    id:'m7', stage:'round16', status:'upcoming', venue:'Hard Rock Stadium, מיאמי',
    dateTime:'2026-06-28T21:00:00',
    teamA:{ code:'TBD', name:'מועמד א',  flag:'⚽' },
    teamB:{ code:'TBD', name:'מועמד ב',  flag:'⚽' },
  },
];

export const MOCK_PREDICTIONS: Prediction[] = [
  { matchId:'m1', userId:'u1', scoreA:1, scoreB:2, savedAt:'2026-06-11T18:00:00' },
  { matchId:'m2', userId:'u1', scoreA:2, scoreB:1, savedAt:'2026-06-11T19:00:00' },
  { matchId:'m3', userId:'u1', scoreA:2, scoreB:0, savedAt:'2026-06-12T10:00:00' },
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

export const OPENING_MATCH_DATE = new Date('2026-06-11T20:00:00');
