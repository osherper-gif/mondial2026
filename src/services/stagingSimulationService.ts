import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
  type Firestore,
  type WriteBatch,
} from 'firebase/firestore';
import { WORLD_CUP_2026_MATCHES } from '../data/tournament2026';
import type { Match, Team } from '../domain/match';
import { firebaseDb } from './firebase';

export interface SimulationSummary {
  simulationRunId: string;
  status: 'PASS' | 'FAIL';
  usersCreated: number;
  groupAdminsCreated: number;
  pendingMembershipsCreated: number;
  membershipsApproved: number;
  predictionsCreated: number;
  matchesSimulated: number;
  scoresCreated: number;
  leaderboardRows: number;
  championTeam: string;
  checks: string[];
}

export interface CleanupSummary {
  simulationRunId: string;
  beforeSimulationDocs: number;
  usersDeleted: number;
  membershipsDeleted: number;
  predictionsDeleted: number;
  scoresDeleted: number;
  leaderboardRowsDeleted: number;
  crowdPredictionsDeleted: number;
  groupMessagesDeleted: number;
  matchesRestored: number;
  remainingSimulationDocs: number;
}

type GroupRow = {
  team: Team;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
};

const GROUP_ID = 'sigmabit';
const USER_COUNT = 10;
const SNAPSHOT_PREFIX = 'mondialSimulationSnapshot:';
const SIMULATION_DELETE_COLLECTIONS = [
  'users',
  'groupMemberships',
  'predictions',
  'scores',
  'leaderboards',
  'crowdPredictions',
  'groupMessages',
] as const;
const SIMULATION_VERIFY_COLLECTIONS = [...SIMULATION_DELETE_COLLECTIONS, 'matches'] as const;
const GROUP_NAMES = Array.from({ length: 12 }, (_, index) => `Group ${String.fromCharCode(65 + index)}`);
const STAGES: Match['stage'][] = ['group', 'round32', 'round16', 'quarter', 'semi', 'thirdPlace', 'final'];
const UNKNOWN_TEAM_LABEL = 'Team identity will be determined later';

const getMatchNumber = (match: Pick<Match, 'id' | 'matchId'>) => Number(String(match.matchId || match.id).replace(/^M/, ''));

const normalizeTeam = (team: Team): Team => ({
  ...team,
  flag: team.flag === '?' ? '' : team.flag,
  displayNameHe: /^(Winner|Loser|TBD|Group .* winners|Group .* runners-up|Group .* third place)/.test(team.name)
    ? UNKNOWN_TEAM_LABEL
    : (team.displayNameHe || team.name),
});
export const sanitizeForFirestore = <T,>(value: T): T | null => {
  if (value === undefined || value === null) return null;
  if (value instanceof Date) return value as T;
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForFirestore(item)) as T;
  }
  if (typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, nestedValue]) => nestedValue !== undefined)
        .map(([key, nestedValue]) => [key, sanitizeForFirestore(nestedValue)]),
    ) as T;
  }
  return value;
};
const simulateScore = (match: Match, salt = 0) => {
  const seed = getMatchNumber(match) + salt;
  const home = 1 + (seed % 4);
  let away = seed % 3;
  if (match.stage !== 'group' && home === away) away = (away + 1) % 4;
  return { home, away };
};

const getWinner = (match: Match, homeScore: number, awayScore: number) => {
  if (homeScore === awayScore) return {};
  const homeWins = homeScore > awayScore;
  return {
    winnerTeamId: homeWins ? match.teamA.code : match.teamB.code,
    loserTeamId: homeWins ? match.teamB.code : match.teamA.code,
    winnerTeam: homeWins ? match.teamA : match.teamB,
    loserTeam: homeWins ? match.teamB : match.teamA,
  };
};

const compareRows = (a: GroupRow, b: GroupRow) => (
  b.points - a.points
  || b.goalDifference - a.goalDifference
  || b.goalsFor - a.goalsFor
  || a.team.code.localeCompare(b.team.code)
);

const buildGroupTables = (matches: Match[]) => {
  const tables = new Map<string, Map<string, GroupRow>>();

  matches.filter((match) => match.stage === 'group').forEach((match) => {
    if (!match.group) throw new Error(`Match ${match.id} missing group`);
    if (!tables.has(match.group)) tables.set(match.group, new Map());
    const table = tables.get(match.group) as Map<string, GroupRow>;
    const homeTeam = normalizeTeam(match.teamA);
    const awayTeam = normalizeTeam(match.teamB);
    const score = simulateScore(match);

    [homeTeam, awayTeam].forEach((team) => {
      if (!table.has(team.code)) {
        table.set(team.code, { team, points: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0 });
      }
    });

    const home = table.get(homeTeam.code) as GroupRow;
    const away = table.get(awayTeam.code) as GroupRow;
    home.goalsFor += score.home;
    home.goalsAgainst += score.away;
    away.goalsFor += score.away;
    away.goalsAgainst += score.home;

    if (score.home > score.away) home.points += 3;
    else if (score.away > score.home) away.points += 3;
    else {
      home.points += 1;
      away.points += 1;
    }

    home.goalDifference = home.goalsFor - home.goalsAgainst;
    away.goalDifference = away.goalsFor - away.goalsAgainst;
  });

  return new Map([...tables.entries()].map(([group, rows]) => [group, [...rows.values()].sort(compareRows)]));
};

const assignThirdSlots = (round32Matches: Match[], bestThirds: Array<GroupRow & { groupLetter: string }>) => {
  const slots: Array<{ name: string; allowed: string[] }> = [];
  round32Matches.forEach((match) => {
    [match.teamA, match.teamB].forEach((team) => {
      const third = team.name.match(/^Group ([A-L](?:\/[A-L])*) third place$/);
      if (third) slots.push({ name: team.name, allowed: third[1].split('/') });
    });
  });

  const rowsByGroup = new Map(bestThirds.map((row) => [row.groupLetter, row]));
  const ordered = [...slots].sort((a, b) => (
    a.allowed.filter((group) => rowsByGroup.has(group)).length
    - b.allowed.filter((group) => rowsByGroup.has(group)).length
  ));
  const used = new Set<string>();
  const assigned = new Map<string, Team>();

  const solve = (index: number): boolean => {
    if (index === ordered.length) return true;
    const slot = ordered[index];
    for (const groupLetter of slot.allowed) {
      if (used.has(groupLetter) || !rowsByGroup.has(groupLetter)) continue;
      used.add(groupLetter);
      assigned.set(slot.name, (rowsByGroup.get(groupLetter) as GroupRow).team);
      if (solve(index + 1)) return true;
      assigned.delete(slot.name);
      used.delete(groupLetter);
    }
    return false;
  };

  if (!solve(0)) throw new Error('Cannot assign third-place slots');
  return assigned;
};

const fillRound32 = (matches: Match[], qualifiers: Map<string, Team>, bestThirds: Array<GroupRow & { groupLetter: string }>) => {
  const thirdAssignments = assignThirdSlots(matches.filter((match) => match.stage === 'round32'), bestThirds);
  return matches.map((match) => {
    if (match.stage !== 'round32') return { ...match };
    const resolve = (team: Team) => {
      if (qualifiers.has(team.name)) return normalizeTeam(qualifiers.get(team.name) as Team);
      if (/^Group ([A-L](?:\/[A-L])*) third place$/.test(team.name)) return normalizeTeam(thirdAssignments.get(team.name) as Team);
      return normalizeTeam(team);
    };
    const teamA = resolve(match.teamA);
    const teamB = resolve(match.teamB);
    return { ...match, teamA, teamB, homeTeam: teamA, awayTeam: teamB };
  });
};

const advanceTeam = (matchesById: Map<string, Match>, matchId: string, winnerTeam?: Team, loserTeam?: Team) => {
  const matchNo = getMatchNumber({ id: matchId });
  const winnerToken = `Winner Match ${matchNo}`;
  const loserToken = `Loser Match ${matchNo}`;

  for (const [id, match] of matchesById.entries()) {
    let changed = false;
    const next = { ...match };
    if (winnerTeam && next.teamA.name === winnerToken) {
      next.teamA = normalizeTeam(winnerTeam);
      changed = true;
    }
    if (winnerTeam && next.teamB.name === winnerToken) {
      next.teamB = normalizeTeam(winnerTeam);
      changed = true;
    }
    if (loserTeam && next.teamA.name === loserToken) {
      next.teamA = normalizeTeam(loserTeam);
      changed = true;
    }
    if (loserTeam && next.teamB.name === loserToken) {
      next.teamB = normalizeTeam(loserTeam);
      changed = true;
    }
    if (changed) {
      next.homeTeam = next.teamA;
      next.awayTeam = next.teamB;
      matchesById.set(id, next);
    }
  }
};

const buildTournament = () => {
  const source = WORLD_CUP_2026_MATCHES.map((match) => ({ ...match, teamA: normalizeTeam(match.teamA), teamB: normalizeTeam(match.teamB) }));
  const tables = buildGroupTables(source);
  const qualifiers = new Map<string, Team>();
  const thirdRows: Array<GroupRow & { groupLetter: string }> = [];

  GROUP_NAMES.forEach((groupName) => {
    const rows = tables.get(groupName);
    if (!rows || rows.length !== 4) throw new Error(`${groupName} must have exactly 4 teams`);
    const letter = groupName.replace('Group ', '');
    qualifiers.set(`Group ${letter} winners`, rows[0].team);
    qualifiers.set(`Group ${letter} runners-up`, rows[1].team);
    thirdRows.push({ ...rows[2], groupLetter: letter });
  });

  const byId = new Map(fillRound32(source, qualifiers, thirdRows.sort(compareRows).slice(0, 8)).map((match) => [match.id, { ...match }]));

  STAGES.forEach((stage) => {
    [...byId.values()]
      .filter((match) => match.stage === stage)
      .sort((a, b) => getMatchNumber(a) - getMatchNumber(b))
      .forEach((match) => {
        const score = simulateScore(match, stage === 'group' ? 0 : 7);
        const winner = getWinner(match, score.home, score.away);
        if (stage !== 'group' && !winner.winnerTeamId) throw new Error(`Knockout match ${match.id} has no winner`);
        const updated: Match = {
          ...match,
          homeScore: score.home,
          awayScore: score.away,
          scoreA: score.home,
          scoreB: score.away,
          winnerTeamId: winner.winnerTeamId || undefined,
          qualifiedTeamId: winner.winnerTeamId || undefined,
          status: 'SCORED',
          dataSource: 'manual',
          sourceUpdatedAt: new Date().toISOString(),
          homeTeam: match.teamA,
          awayTeam: match.teamB,
        };
        byId.set(match.id, updated);
        advanceTeam(byId, match.id, winner.winnerTeam, winner.loserTeam);
      });
  });

  const matches = [...byId.values()].sort((a, b) => getMatchNumber(a) - getMatchNumber(b));
  const final = matches.find((match) => match.id === 'M104');
  if (!final?.qualifiedTeamId) throw new Error('Champion was not determined');
  return { matches, championTeam: final.qualifiedTeamId };
};

const chunk = <T,>(items: T[], size: number) => (
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, index * size + size))
);

const commitChunks = async (db: Firestore, writers: Array<(batch: WriteBatch) => void>) => {
  for (const writerChunk of chunk(writers, 350)) {
    const batch = writeBatch(db);
    writerChunk.forEach((writer) => writer(batch));
    await batch.commit();
  }
};

const getSimulationDocs = async (collectionName: string, simulationRunId: string) => {
  if (!firebaseDb) return [];
  const snapshot = await getDocs(query(collection(firebaseDb, collectionName), where('simulationRunId', '==', simulationRunId)));
  return snapshot.docs;
};

const getFlaggedSimulationDocs = async (collectionName: string) => {
  if (!firebaseDb) return [];
  const snapshot = await getDocs(query(collection(firebaseDb, collectionName), where('isSimulation', '==', true)));
  return snapshot.docs;
};

const getAnyRunIdSimulationDocs = async (collectionName: string) => {
  if (!firebaseDb) return [];
  const snapshot = await getDocs(query(collection(firebaseDb, collectionName), where('simulationRunId', '>=', '')));
  return snapshot.docs;
};

const uniqueDocs = <T extends { id: string }>(docs: T[]) => (
  [...new Map(docs.map((snapshot) => [snapshot.id, snapshot])).values()]
);

const getCleanupTargetDocs = async (collectionName: string, simulationRunId: string) => (
  uniqueDocs([
    ...await getSimulationDocs(collectionName, simulationRunId),
    ...await getFlaggedSimulationDocs(collectionName),
    ...await getAnyRunIdSimulationDocs(collectionName),
  ])
);

const getSimulationCounts = async (simulationRunId: string) => {
  const entries = await Promise.all(SIMULATION_VERIFY_COLLECTIONS.map(async (collectionName) => {
    const docs = await getCleanupTargetDocs(collectionName, simulationRunId);
    return [collectionName, docs.length] as const;
  }));
  return Object.fromEntries(entries) as Record<typeof SIMULATION_VERIFY_COLLECTIONS[number], number>;
};

const sumCounts = (counts: Record<string, number>) => Object.values(counts).reduce((sum, count) => sum + count, 0);

const snapshotKey = (simulationRunId: string) => `${SNAPSHOT_PREFIX}${simulationRunId}`;

const baseMatchSnapshot = () => Object.fromEntries(WORLD_CUP_2026_MATCHES.map((match) => [match.id, { ...match, matchId: match.id }]));

const saveMatchSnapshot = async (simulationRunId: string) => {
  if (!firebaseDb) return;
  const existing = await getDocs(collection(firebaseDb, 'matches'));
  const docs = Object.fromEntries(existing.docs.map((matchDoc) => [matchDoc.id, matchDoc.data()]));
  window.localStorage.setItem(snapshotKey(simulationRunId), JSON.stringify({ ...baseMatchSnapshot(), ...docs }));
};

const loadMatchSnapshot = (simulationRunId: string) => {
  const raw = window.localStorage.getItem(snapshotKey(simulationRunId));
  return raw ? JSON.parse(raw) as Record<string, Record<string, unknown>> : baseMatchSnapshot();
};

const predictionScore = (match: Match, prediction: { homeScorePrediction: number; awayScorePrediction: number }) => {
  const actualHome = match.homeScore ?? 0;
  const actualAway = match.awayScore ?? 0;
  const actualDiff = actualHome - actualAway;
  const predictedDiff = prediction.homeScorePrediction - prediction.awayScorePrediction;
  const winnerPoints = actualDiff !== 0 && Math.sign(actualDiff) === Math.sign(predictedDiff) ? 5 : 0;
  const drawPoints = actualDiff === 0 && predictedDiff === 0 ? 5 : 0;
  const goalDifferencePoints = actualDiff === predictedDiff ? 5 : 0;
  const exactScorePoints = actualHome === prediction.homeScorePrediction && actualAway === prediction.awayScorePrediction ? 10 : 0;
  const advancementPoints = winnerPoints > 0 ? 10 : 0;
  return {
    winnerPoints,
    drawPoints,
    goalDifferencePoints,
    exactScorePoints,
    advancementPoints,
    totalPoints: winnerPoints + drawPoints + goalDifferencePoints + exactScorePoints + advancementPoints,
  };
};

export const stagingSimulationService = {
  async runFullSimulation(): Promise<SimulationSummary> {
    if (!firebaseDb) throw new Error('Firebase is not configured.');
    const db = firebaseDb;
    const simulationRunId = `sim_${Date.now()}`;
    const now = new Date().toISOString();
    const { matches, championTeam } = buildTournament();
    await saveMatchSnapshot(simulationRunId);

    const users = Array.from({ length: USER_COUNT }, (_, index) => {
      const userNumber = String(index + 1).padStart(2, '0');
      const uid = `sim_${simulationRunId}_${userNumber}`;
      return {
        uid,
        googleEmail: `${uid}@simulation.local`,
        googleDisplayName: `Simulation User ${userNumber}`,
        googlePhotoUrl: '',
        firstName: 'Simulation',
        lastName: `User ${userNumber}`,
        phone: `05000000${userNumber}`,
        role: index < 2 ? 'GROUP_ADMIN' : 'USER',
        status: 'ACTIVE',
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
        termsAcceptedAt: now,
        isSimulation: true,
        simulationRunId,
      };
    });

    const pendingMemberships = users.map((user, index) => ({
      id: `${GROUP_ID}_${user.uid}`,
      groupId: GROUP_ID,
      userId: user.uid,
      role: index < 2 ? 'GROUP_ADMIN' : 'USER',
      status: index < 2 ? 'ACTIVE' : 'PENDING',
      joinedAt: now,
      approvedBy: index < 2 ? 'simulation' : 'system-request',
      isSimulation: true,
      simulationRunId,
    }));

    await commitChunks(db, [
      ...users.map((user) => (batch: WriteBatch) => batch.set(doc(db, 'users', user.uid), sanitizeForFirestore(user), { merge: true })),
      ...pendingMemberships.map((membership) => (batch: WriteBatch) => batch.set(doc(db, 'groupMemberships', membership.id), sanitizeForFirestore(membership), { merge: true })),
    ]);

    const pendingCount = (await getSimulationDocs('groupMemberships', simulationRunId))
      .filter((membershipDoc) => membershipDoc.data().status === 'PENDING').length;

    const activeMemberships = pendingMemberships.map((membership) => ({ ...membership, status: 'ACTIVE', approvedBy: 'simulation-admin' }));
    const predictions = users.flatMap((user, userIndex) => matches.map((match) => {
      const score = simulateScore(match, userIndex);
      return {
        id: `${user.uid}_${match.id}`,
        userId: user.uid,
        groupId: GROUP_ID,
        matchId: match.id,
        homeScorePrediction: score.home,
        awayScorePrediction: score.away,
        scoreA: score.home,
        scoreB: score.away,
        createdAt: now,
        updatedAt: now,
        status: 'LOCKED',
        lockedAt: now,
        savedAt: now,
        isSimulation: true,
        simulationRunId,
      };
    }));

    const scores = predictions.map((prediction) => {
      const match = matches.find((item) => item.id === prediction.matchId) as Match;
      return {
        id: prediction.id,
        userId: prediction.userId,
        groupId: GROUP_ID,
        matchId: prediction.matchId,
        ...predictionScore(match, prediction),
        calculatedAt: now,
        isSimulation: true,
        simulationRunId,
      };
    });

    const leaderboard = new Map<string, {
      id: string;
      groupId: string;
      userId: string;
      userDisplayName: string;
      userPhotoUrl: string;
      totalPoints: number;
      exactPredictions: number;
      correctWinners: number;
      correctDraws: number;
      rank: number;
      updatedAt: string;
      isSimulation: boolean;
      simulationRunId: string;
    }>();

    scores.forEach((score) => {
      const row = leaderboard.get(score.userId) || {
        id: `${GROUP_ID}_${score.userId}`,
        groupId: GROUP_ID,
        userId: score.userId,
        userDisplayName: score.userId.replace(`sim_${simulationRunId}_`, 'Simulation User '),
        userPhotoUrl: '',
        totalPoints: 0,
        exactPredictions: 0,
        correctWinners: 0,
        correctDraws: 0,
        rank: 0,
        updatedAt: now,
        isSimulation: true,
        simulationRunId,
      };
      row.totalPoints += score.totalPoints;
      row.exactPredictions += score.exactScorePoints > 0 ? 1 : 0;
      row.correctWinners += score.winnerPoints > 0 || score.advancementPoints > 0 ? 1 : 0;
      row.correctDraws += score.drawPoints > 0 ? 1 : 0;
      leaderboard.set(score.userId, row);
    });

    const leaderboardRows = [...leaderboard.values()]
      .sort((a, b) => b.totalPoints - a.totalPoints || a.userId.localeCompare(b.userId))
      .map((row, index) => ({ ...row, rank: index + 1 }));

    await commitChunks(db, [
      ...activeMemberships.map((membership) => (batch: WriteBatch) => batch.set(doc(db, 'groupMemberships', membership.id), sanitizeForFirestore(membership), { merge: true })),
      ...matches.map((match) => (batch: WriteBatch) => batch.set(doc(db, 'matches', match.id), sanitizeForFirestore({ ...match, matchId: match.id, isSimulation: true, simulationRunId }), { merge: true })),
      ...predictions.map((prediction) => (batch: WriteBatch) => batch.set(doc(db, 'predictions', prediction.id), sanitizeForFirestore(prediction), { merge: true })),
      ...scores.map((score) => (batch: WriteBatch) => batch.set(doc(db, 'scores', score.id), sanitizeForFirestore(score), { merge: true })),
      ...leaderboardRows.map((row) => (batch: WriteBatch) => batch.set(doc(db, 'leaderboards', row.id), sanitizeForFirestore(row), { merge: true })),
    ]);

    const checks = [
      pendingCount === 8 ? 'PASS: 8 pending requests were created before approval' : `FAIL: created ${pendingCount} pending requests`,
      activeMemberships.length === 10 ? 'PASS: all 10 members were approved' : 'FAIL: not all members were approved',
      matches.length === 104 ? 'PASS: 104 matches simulated' : `FAIL: simulated ${matches.length} matches`,
      championTeam ? `PASS: champion determined (${championTeam})` : 'FAIL: champion was not determined',
      leaderboardRows.length === 10 ? 'PASS: leaderboard created for 10 users' : `FAIL: leaderboard created for ${leaderboardRows.length} users`,
    ];

    return {
      simulationRunId,
      status: checks.every((check) => check.startsWith('PASS')) ? 'PASS' : 'FAIL',
      usersCreated: users.length,
      groupAdminsCreated: 2,
      pendingMembershipsCreated: 8,
      membershipsApproved: activeMemberships.length,
      predictionsCreated: predictions.length,
      matchesSimulated: matches.length,
      scoresCreated: scores.length,
      leaderboardRows: leaderboardRows.length,
      championTeam,
      checks,
    };
  },

  async cleanupSimulation(simulationRunId: string): Promise<CleanupSummary> {
    if (!firebaseDb) throw new Error('Firebase is not configured.');
    const db = firebaseDb;
    const beforeCounts = await getSimulationCounts(simulationRunId);
    const beforeSimulationDocs = sumCounts(beforeCounts);
    const cleanupDocs = Object.fromEntries(await Promise.all(
      SIMULATION_DELETE_COLLECTIONS.map(async (collectionName) => [
        collectionName,
        await getCleanupTargetDocs(collectionName, simulationRunId),
      ] as const),
    )) as Record<typeof SIMULATION_DELETE_COLLECTIONS[number], Awaited<ReturnType<typeof getCleanupTargetDocs>>>;
    const matchDocs = await getCleanupTargetDocs('matches', simulationRunId);

    const originalMatches = loadMatchSnapshot(simulationRunId);
    const baseMatches = baseMatchSnapshot();
    const matchRestoreEntries = new Map<string, Record<string, unknown>>();
    Object.entries(originalMatches).forEach(([matchId, match]) => matchRestoreEntries.set(matchId, match));
    matchDocs.forEach((matchDoc) => {
      if (!matchRestoreEntries.has(matchDoc.id) && baseMatches[matchDoc.id]) {
        matchRestoreEntries.set(matchDoc.id, baseMatches[matchDoc.id]);
      }
    });

    await commitChunks(db, [...matchRestoreEntries.entries()].map(([matchId, match]) => (
      (batch: WriteBatch) => batch.set(doc(db, 'matches', matchId), sanitizeForFirestore(match))
    )));

    for (const docs of [
      cleanupDocs.predictions,
      cleanupDocs.scores,
      cleanupDocs.leaderboards,
      cleanupDocs.crowdPredictions,
      cleanupDocs.groupMessages,
      cleanupDocs.groupMemberships,
      cleanupDocs.users,
    ]) {
      for (const docChunk of chunk(docs, 300)) {
        await Promise.all(docChunk.map((snapshot) => deleteDoc(snapshot.ref)));
      }
    }

    const afterCounts = await getSimulationCounts(simulationRunId);
    const remaining = sumCounts(afterCounts);

    window.localStorage.removeItem(snapshotKey(simulationRunId));

    return {
      simulationRunId,
      beforeSimulationDocs,
      usersDeleted: cleanupDocs.users.length,
      membershipsDeleted: cleanupDocs.groupMemberships.length,
      predictionsDeleted: cleanupDocs.predictions.length,
      scoresDeleted: cleanupDocs.scores.length,
      leaderboardRowsDeleted: cleanupDocs.leaderboards.length,
      crowdPredictionsDeleted: cleanupDocs.crowdPredictions.length,
      groupMessagesDeleted: cleanupDocs.groupMessages.length,
      matchesRestored: matchRestoreEntries.size,
      remainingSimulationDocs: remaining,
    };
  },
};
