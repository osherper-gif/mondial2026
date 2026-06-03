import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { WORLD_CUP_2026_MATCHES } from '../data/tournament2026';
import type { Match, PersistedMatchStatus } from '../domain/match';
import { firebaseDb } from './firebase';

const toPersistedStatus = (match: Match): PersistedMatchStatus => {
  if (match.status === 'LOCKED' || match.status === 'LIVE' || match.status === 'FINISHED' || match.status === 'SCORED') {
    return match.status;
  }

  if (match.status === 'locked') return 'LOCKED';
  if (match.status === 'live') return 'LIVE';
  if (match.status === 'finished') return 'FINISHED';
  if (match.status === 'scored') return 'SCORED';
  return 'SCHEDULED';
};

const withoutUndefined = <T extends Record<string, unknown>>(value: T): T => (
  Object.fromEntries(Object.entries(value).filter(([, nestedValue]) => nestedValue !== undefined)) as T
);

export const normalizeMatchForFirestore = (match: Match): Match => {
  const kickoffAt = match.kickoffAt || match.dateTime;

  return {
    ...match,
    matchId: match.matchId || match.id,
    kickoffAt,
    predictionDeadlineAt: match.predictionDeadlineAt || kickoffAt,
    predictionDeadlineAtMs: new Date(match.predictionDeadlineAt || kickoffAt).getTime(),
    homeTeam: match.homeTeam || match.teamA,
    awayTeam: match.awayTeam || match.teamB,
    stadium: match.stadium || match.venue,
    city: match.city || '',
    status: toPersistedStatus(match),
    homeScore: match.homeScore ?? match.scoreA,
    awayScore: match.awayScore ?? match.scoreB,
    dataSource: match.dataSource || 'manual',
    sourceUpdatedAt: match.sourceUpdatedAt || new Date().toISOString(),
  } as Match & { predictionDeadlineAtMs: number };
};

const fromFirestoreMatch = (match: Match): Match => ({
  ...match,
  id: match.matchId || match.id,
  teamA: match.teamA || match.homeTeam || WORLD_CUP_2026_MATCHES[0].teamA,
  teamB: match.teamB || match.awayTeam || WORLD_CUP_2026_MATCHES[0].teamB,
  homeTeam: match.homeTeam || match.teamA,
  awayTeam: match.awayTeam || match.teamB,
  dateTime: match.dateTime || match.kickoffAt || '',
  venue: match.venue || [match.stadium, match.city].filter(Boolean).join(', '),
  scoreA: match.scoreA ?? match.homeScore,
  scoreB: match.scoreB ?? match.awayScore,
});

export const matchService = {
  async getMatch(matchId: string): Promise<Match | null> {
    if (!firebaseDb) {
      return WORLD_CUP_2026_MATCHES.find((match) => match.id === matchId || match.matchId === matchId) || null;
    }

    const snapshot = await getDoc(doc(firebaseDb, 'matches', matchId));
    return snapshot.exists() ? fromFirestoreMatch(snapshot.data() as Match) : null;
  },

  async getMatches(): Promise<Match[]> {
    if (!firebaseDb) {
      return WORLD_CUP_2026_MATCHES;
    }

    const snapshot = await getDocs(collection(firebaseDb, 'matches'));
    if (snapshot.empty) {
      return WORLD_CUP_2026_MATCHES;
    }

    return snapshot.docs
      .map((matchDoc) => fromFirestoreMatch(matchDoc.data() as Match))
      .sort((a, b) => new Date(a.kickoffAt || a.dateTime).getTime() - new Date(b.kickoffAt || b.dateTime).getTime());
  },

  async getMatchesByGroup(groupName: string): Promise<Match[]> {
    const matches = await this.getMatches();
    return matches.filter((match) => match.group === groupName);
  },

  async getUpcomingMatches(): Promise<Match[]> {
    const now = Date.now();
    const matches = await this.getMatches();
    return matches.filter((match) => new Date(match.predictionDeadlineAt || match.kickoffAt || match.dateTime).getTime() > now);
  },

  async getKnockoutMatches(): Promise<Match[]> {
    const matches = await this.getMatches();
    return matches.filter((match) => match.stage !== 'group');
  },

  async updateMatch(match: Match): Promise<void> {
    if (!firebaseDb) {
      return;
    }

    const persistedMatch = normalizeMatchForFirestore(match);
    await setDoc(
      doc(firebaseDb, 'matches', persistedMatch.matchId || persistedMatch.id),
      withoutUndefined(persistedMatch as Match & Record<string, unknown>),
      { merge: true },
    );
  },

  async importTournamentMatches(matches: Match[] = WORLD_CUP_2026_MATCHES): Promise<number> {
    if (!firebaseDb) {
      return 0;
    }

    await Promise.all(matches.map((match) => this.updateMatch(match)));
    return matches.length;
  },

  async getMatchesByStatus(status: PersistedMatchStatus): Promise<Match[]> {
    if (!firebaseDb) {
      return WORLD_CUP_2026_MATCHES.filter((match) => toPersistedStatus(match) === status);
    }

    const matchesQuery = query(collection(firebaseDb, 'matches'), where('status', '==', status));
    const snapshot = await getDocs(matchesQuery);
    return snapshot.docs.map((matchDoc) => fromFirestoreMatch(matchDoc.data() as Match));
  },
};
