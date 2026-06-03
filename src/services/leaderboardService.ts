import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { MOCK_LEADERBOARD } from '../mock/data';
import type { LeaderboardEntry, User } from '../types';
import { firebaseDb } from './firebase';
import type { PersistedLeaderboardEntry } from './scoringService';

const DEFAULT_GROUP_ID = 'sigmabit';

const mapPersistedEntryToLeaderboardEntry = (entry: PersistedLeaderboardEntry): LeaderboardEntry => {
  const displayName = entry.userDisplayName || entry.userEmail || `משתמש ${entry.userId.slice(0, 8)}`;
  const [firstName = displayName, ...lastNameParts] = displayName.split(' ').filter(Boolean);
  const user: User = {
    id: entry.userId,
    uid: entry.userId,
    firstName: firstName || entry.userId.slice(0, 8),
    lastName: lastNameParts.join(' '),
    phone: '',
    email: entry.userEmail || '',
    photoURL: entry.userPhotoUrl,
    role: 'user',
    groupId: entry.groupId,
    score: entry.totalPoints,
    rank: entry.rank,
    exactPredictions: entry.exactPredictions,
    correctWinner: entry.correctWinners,
    rankChange: 0,
    approved: true,
  };

  return {
    user,
    score: entry.totalPoints,
    rank: entry.rank,
    exactPredictions: entry.exactPredictions,
    correctWinner: entry.correctWinners,
    correctDraws: entry.correctDraws,
    rankChange: 0,
  } as LeaderboardEntry & { correctDraws: number };
};

export const leaderboardService = {
  async getLeaderboard(groupId = DEFAULT_GROUP_ID): Promise<LeaderboardEntry[]> {
    if (!firebaseDb) {
      return [...MOCK_LEADERBOARD];
    }

    const leaderboardQuery = query(collection(firebaseDb, 'leaderboards'), where('groupId', '==', groupId));
    const snapshot = await getDocs(leaderboardQuery);
    return snapshot.docs
      .map((leaderboardDoc) => mapPersistedEntryToLeaderboardEntry(leaderboardDoc.data() as PersistedLeaderboardEntry))
      .sort((a, b) => a.rank - b.rank);
  },

  async getLeaderboardEntry(userId: string, groupId = DEFAULT_GROUP_ID): Promise<LeaderboardEntry | null> {
    if (!firebaseDb) {
      return MOCK_LEADERBOARD.find((entry) => entry.user.id === userId) ?? null;
    }

    const snapshot = await getDoc(doc(firebaseDb, 'leaderboards', `${groupId}_${userId}`));
    return snapshot.exists()
      ? mapPersistedEntryToLeaderboardEntry(snapshot.data() as PersistedLeaderboardEntry)
      : null;
  },
};
