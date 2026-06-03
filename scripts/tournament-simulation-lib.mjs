import fs from 'node:fs';

export const STAGES = ['round32', 'round16', 'quarter', 'semi', 'thirdPlace', 'final'];
export const GROUP_NAMES = Array.from({ length: 12 }, (_, index) => `Group ${String.fromCharCode(65 + index)}`);

export const PLACEHOLDER_TEAM_LABEL = 'זהות הנבחרת תיקבע בהמשך';
export const LIMITED_INTELLIGENCE_LABEL = 'מידע רקע מוגבל זמין עבור נבחרת זו';

export function loadTournamentMatches(path = 'src/data/tournament2026.ts') {
  const source = fs.readFileSync(path, 'utf8');
  const match = source.match(/export const WORLD_CUP_2026_MATCHES: Match\[] = ([\s\S]*?);\n\nexport const TEAM_INTELLIGENCE/);

  if (!match) {
    throw new Error('Could not find WORLD_CUP_2026_MATCHES in src/data/tournament2026.ts');
  }

  return JSON.parse(match[1]);
}

export function getMatchNumber(match) {
  return Number(String(match.matchId || match.id).replace(/^M/, ''));
}

export function normalizeTeam(team) {
  if (!team) return { code: 'TBD', name: 'TBD', displayNameHe: PLACEHOLDER_TEAM_LABEL, flag: '' };

  const isPlaceholder = /^(Winner|Loser|TBD|Group .* winners|Group .* runners-up|Group .* third place)/.test(team.name);
  return {
    ...team,
    flag: team.flag === '?' ? '' : team.flag,
    displayNameHe: isPlaceholder ? PLACEHOLDER_TEAM_LABEL : (team.displayNameHe || team.name),
  };
}

export function simulateScore(match, salt = 0) {
  const seed = getMatchNumber(match) + salt;
  const home = 1 + (seed % 4);
  let away = seed % 3;

  if (match.stage !== 'group' && home === away) {
    away = (away + 1) % 4;
  }

  return { home, away };
}

export function determineWinner(match, homeScore, awayScore) {
  if (homeScore === awayScore) {
    return { winnerTeamId: null, loserTeamId: null, winnerTeam: null, loserTeam: null, isDraw: true };
  }

  const homeWins = homeScore > awayScore;
  return {
    winnerTeamId: homeWins ? match.teamA.code : match.teamB.code,
    loserTeamId: homeWins ? match.teamB.code : match.teamA.code,
    winnerTeam: homeWins ? match.teamA : match.teamB,
    loserTeam: homeWins ? match.teamB : match.teamA,
    isDraw: false,
  };
}

export function buildGroupTables(matches) {
  const tables = new Map();

  for (const match of matches.filter((item) => item.stage === 'group')) {
    const groupName = match.group;
    if (!groupName) throw new Error(`Group match ${match.id} is missing group`);

    if (!tables.has(groupName)) tables.set(groupName, new Map());
    const table = tables.get(groupName);
    const home = normalizeTeam(match.teamA);
    const away = normalizeTeam(match.teamB);
    const { home: homeScore, away: awayScore } = simulateScore(match);

    for (const team of [home, away]) {
      if (!table.has(team.code)) {
        table.set(team.code, {
          group: groupName,
          team,
          played: 0,
          points: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          goalDifference: 0,
        });
      }
    }

    const homeRow = table.get(home.code);
    const awayRow = table.get(away.code);
    homeRow.played += 1;
    awayRow.played += 1;
    homeRow.goalsFor += homeScore;
    homeRow.goalsAgainst += awayScore;
    awayRow.goalsFor += awayScore;
    awayRow.goalsAgainst += homeScore;

    if (homeScore > awayScore) homeRow.points += 3;
    else if (awayScore > homeScore) awayRow.points += 3;
    else {
      homeRow.points += 1;
      awayRow.points += 1;
    }

    homeRow.goalDifference = homeRow.goalsFor - homeRow.goalsAgainst;
    awayRow.goalDifference = awayRow.goalsFor - awayRow.goalsAgainst;
  }

  const rankedTables = new Map();
  for (const [groupName, table] of tables.entries()) {
    rankedTables.set(groupName, [...table.values()].sort(compareRows));
  }

  return rankedTables;
}

function compareRows(a, b) {
  return b.points - a.points
    || b.goalDifference - a.goalDifference
    || b.goalsFor - a.goalsFor
    || a.team.code.localeCompare(b.team.code);
}

export function getQualifiers(groupTables) {
  const qualifiers = {};
  const thirdPlaced = [];

  for (const groupName of GROUP_NAMES) {
    const rows = groupTables.get(groupName);
    if (!rows || rows.length !== 4) {
      throw new Error(`${groupName} must contain exactly 4 teams`);
    }

    const groupLetter = groupName.replace('Group ', '');
    qualifiers[`Group ${groupLetter} winners`] = rows[0].team;
    qualifiers[`Group ${groupLetter} runners-up`] = rows[1].team;
    thirdPlaced.push({ ...rows[2], groupLetter });
  }

  const bestThirds = thirdPlaced.sort(compareRows).slice(0, 8);
  return { qualifiers, bestThirds };
}

export function fillRound32Slots(matches, qualifiers, bestThirds) {
  const thirdAssignments = assignThirdPlaceSlots(
    matches.filter((match) => match.stage === 'round32'),
    bestThirds,
  );

  return matches.map((match) => {
    if (match.stage !== 'round32') return match;

    const nextMatch = { ...match };
    nextMatch.teamA = resolveSlot(match.teamA, qualifiers, thirdAssignments);
    nextMatch.teamB = resolveSlot(match.teamB, qualifiers, thirdAssignments);
    nextMatch.homeTeam = nextMatch.teamA;
    nextMatch.awayTeam = nextMatch.teamB;
    return nextMatch;
  });
}

function assignThirdPlaceSlots(round32Matches, bestThirds) {
  const slots = [];
  for (const match of round32Matches) {
    for (const team of [match.teamA, match.teamB]) {
      const thirdMatch = team.name.match(/^Group ([A-L](?:\/[A-L])*) third place$/);
      if (thirdMatch) {
        slots.push({ name: team.name, allowed: thirdMatch[1].split('/') });
      }
    }
  }

  const rowsByGroup = new Map(bestThirds.map((row) => [row.groupLetter, row]));
  const orderedSlots = [...slots].sort((a, b) => (
    candidateGroups(a, rowsByGroup).length - candidateGroups(b, rowsByGroup).length
  ));

  const assigned = new Map();
  const usedGroups = new Set();

  const solve = (index) => {
    if (index === orderedSlots.length) return true;
    const slot = orderedSlots[index];

    for (const groupLetter of candidateGroups(slot, rowsByGroup)) {
      if (usedGroups.has(groupLetter)) continue;
      usedGroups.add(groupLetter);
      assigned.set(slot.name, rowsByGroup.get(groupLetter).team);
      if (solve(index + 1)) return true;
      assigned.delete(slot.name);
      usedGroups.delete(groupLetter);
    }

    return false;
  };

  if (!solve(0)) {
    throw new Error('Cannot resolve all third-place bracket slots');
  }

  return assigned;
}

function candidateGroups(slot, rowsByGroup) {
  return slot.allowed.filter((groupLetter) => rowsByGroup.has(groupLetter));
}

function resolveSlot(team, qualifiers, thirdAssignments) {
  const direct = qualifiers[team.name];
  if (direct) return normalizeTeam(direct);

  const thirdMatch = team.name.match(/^Group ([A-L](?:\/[A-L])*) third place$/);
  if (thirdMatch) {
    const third = thirdAssignments.get(team.name);
    if (!third) {
      throw new Error(`Cannot resolve third-place slot ${team.name}`);
    }
    return normalizeTeam(third);
  }

  return normalizeTeam(team);
}

export function buildTournamentSimulation(sourceMatches) {
  const groupTables = buildGroupTables(sourceMatches);
  const { qualifiers, bestThirds } = getQualifiers(groupTables);
  const byId = new Map(fillRound32Slots(sourceMatches, qualifiers, bestThirds).map((match) => [match.id, { ...match }]));
  const updates = [];
  const advancementLog = [];

  for (const match of [...byId.values()].filter((item) => item.stage === 'group')) {
    const score = simulateScore(match);
    const winner = determineWinner(match, score.home, score.away);
    const updated = withResult(match, score, winner);
    byId.set(match.id, updated);
    updates.push(updated);
  }

  for (const stage of STAGES) {
    const stageMatches = [...byId.values()]
      .filter((match) => match.stage === stage)
      .sort((a, b) => getMatchNumber(a) - getMatchNumber(b));

    for (const match of stageMatches) {
      if (isPlaceholderTeam(match.teamA) || isPlaceholderTeam(match.teamB)) {
        throw new Error(`Match ${match.id} still has unresolved teams before simulation`);
      }

      const score = simulateScore(match, 7);
      const winner = determineWinner(match, score.home, score.away);
      if (!winner.winnerTeamId) throw new Error(`Knockout match ${match.id} cannot end without a winner`);

      const updated = withResult(match, score, winner);
      byId.set(match.id, updated);
      updates.push(updated);
      advancementLog.push({ matchId: match.id, winnerTeamId: winner.winnerTeamId, loserTeamId: winner.loserTeamId });
      advanceTeam(byId, match.id, winner.winnerTeam, winner.loserTeam);
    }
  }

  const final = byId.get('M104');
  const thirdPlace = byId.get('M103');

  return {
    simulationMatches: [...byId.values()].sort((a, b) => getMatchNumber(a) - getMatchNumber(b)),
    updates,
    groupTables,
    qualifiers,
    bestThirds,
    advancementLog,
    championTeam: final?.qualifiedTeamId,
    runnerUpTeam: final?.winnerTeamId === final?.teamA.code ? final?.teamB.code : final?.teamA.code,
    thirdPlaceTeam: thirdPlace?.qualifiedTeamId,
  };
}

function withResult(match, score, winner) {
  return {
    ...match,
    teamA: normalizeTeam(match.teamA),
    teamB: normalizeTeam(match.teamB),
    homeTeam: normalizeTeam(match.teamA),
    awayTeam: normalizeTeam(match.teamB),
    homeScore: score.home,
    awayScore: score.away,
    scoreA: score.home,
    scoreB: score.away,
    winnerTeamId: winner.winnerTeamId || undefined,
    qualifiedTeamId: winner.winnerTeamId || undefined,
    status: 'SCORED',
    dataSource: 'manual',
    sourceUpdatedAt: new Date().toISOString(),
  };
}

function advanceTeam(byId, finishedMatchId, winnerTeam, loserTeam) {
  const winnerToken = `Winner Match ${getMatchNumber({ id: finishedMatchId })}`;
  const loserToken = `Loser Match ${getMatchNumber({ id: finishedMatchId })}`;

  for (const [id, match] of byId.entries()) {
    let changed = false;
    const next = { ...match };

    if (next.teamA?.name === winnerToken) {
      next.teamA = normalizeTeam(winnerTeam);
      changed = true;
    }
    if (next.teamB?.name === winnerToken) {
      next.teamB = normalizeTeam(winnerTeam);
      changed = true;
    }
    if (next.teamA?.name === loserToken) {
      next.teamA = normalizeTeam(loserTeam);
      changed = true;
    }
    if (next.teamB?.name === loserToken) {
      next.teamB = normalizeTeam(loserTeam);
      changed = true;
    }

    if (changed) {
      next.homeTeam = next.teamA;
      next.awayTeam = next.teamB;
      byId.set(id, next);
    }
  }
}

function isPlaceholderTeam(team) {
  return !team || /^(Winner|Loser|TBD|Group .* winners|Group .* runners-up|Group .* third place)/.test(team.name);
}

export function validateSimulation(simulation) {
  const errors = [];
  const matches = simulation.simulationMatches;
  const knockout = matches.filter((match) => match.stage !== 'group');

  if (matches.length !== 104) errors.push(`Expected 104 matches, got ${matches.length}`);
  if (matches.filter((match) => match.stage === 'group').length !== 72) errors.push('Expected 72 group matches');
  if (!simulation.championTeam) errors.push('Champion was not determined');
  if (!simulation.thirdPlaceTeam) errors.push('Third place was not determined');

  for (const match of knockout) {
    if (isPlaceholderTeam(match.teamA) || isPlaceholderTeam(match.teamB)) {
      errors.push(`${match.id} still has unresolved knockout teams`);
    }
    if (match.teamA.displayNameHe === PLACEHOLDER_TEAM_LABEL || match.teamB.displayNameHe === PLACEHOLDER_TEAM_LABEL) {
      errors.push(`${match.id} still displays placeholder label`);
    }
  }

  const advancedLosers = new Set();
  for (const event of simulation.advancementLog) {
    if (event.winnerTeamId && event.loserTeamId && event.winnerTeamId === event.loserTeamId) {
      errors.push(`${event.matchId} winner and loser are identical`);
    }
    advancedLosers.add(`${event.matchId}:${event.loserTeamId}`);
  }

  return errors;
}
