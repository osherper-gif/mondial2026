import assert from 'node:assert/strict';

const determineWinner = (match, homeScore, awayScore, options = {}) => {
  if (homeScore === awayScore) {
    if (options.stage !== 'group') {
      return { winnerTeamId: null, qualifiedTeamId: null, isDraw: true, needsTiebreak: true };
    }
    return { winnerTeamId: null, qualifiedTeamId: null, isDraw: true, needsTiebreak: false };
  }

  const winnerTeamId = homeScore > awayScore ? match.teamA.code : match.teamB.code;
  return { winnerTeamId, qualifiedTeamId: winnerTeamId, isDraw: false, needsTiebreak: false };
};

const advanceWinnerToNextMatch = (finishedMatch, nextMatch, slot) => {
  if (!finishedMatch.qualifiedTeamId) {
    throw new Error('Cannot advance without qualifiedTeamId');
  }

  const nextTeam = finishedMatch.qualifiedTeamId === finishedMatch.teamA.code
    ? finishedMatch.teamA
    : finishedMatch.teamB;

  return slot === 'home'
    ? { ...nextMatch, teamA: nextTeam }
    : { ...nextMatch, teamB: nextTeam };
};

const createScoreRecalculator = () => {
  const scored = new Set();
  return (matchId) => {
    if (scored.has(matchId)) return false;
    scored.add(matchId);
    return true;
  };
};

const isPredictionLocked = (deadlineIso, nowIso) => new Date(nowIso).getTime() >= new Date(deadlineIso).getTime();

const canUpdateResult = (user) => user?.role === 'SUPER_ADMIN';

const match = {
  id: 'M001',
  stage: 'group',
  teamA: { code: 'MEX', name: 'Mexico' },
  teamB: { code: 'RSA', name: 'South Africa' },
};

const nextMatch = {
  id: 'M073',
  teamA: { code: 'TBD', name: 'TBD' },
  teamB: { code: 'TBD', name: 'TBD' },
};

assert.equal(determineWinner(match, 2, 1, { stage: 'group' }).winnerTeamId, 'MEX', 'home win determines home winner');
assert.equal(determineWinner(match, 0, 3, { stage: 'group' }).winnerTeamId, 'RSA', 'away win determines away winner');
assert.deepEqual(
  determineWinner(match, 1, 1, { stage: 'group' }),
  { winnerTeamId: null, qualifiedTeamId: null, isDraw: true, needsTiebreak: false },
  'group stage tie is allowed',
);
assert.equal(determineWinner(match, 1, 1, { stage: 'round16' }).needsTiebreak, true, 'knockout draw requires tiebreak');

const finishedMatch = {
  ...match,
  winnerTeamId: 'MEX',
  qualifiedTeamId: 'MEX',
};
const advanced = advanceWinnerToNextMatch(finishedMatch, nextMatch, 'home');
assert.equal(advanced.teamA.code, 'MEX', 'winner advances to next match');
assert.equal(advanced.teamB.code, 'TBD', 'loser does not advance');
assert.throws(() => advanceWinnerToNextMatch({ ...finishedMatch, qualifiedTeamId: null }, nextMatch, 'home'), /qualifiedTeamId/);

const recalculate = createScoreRecalculator();
assert.equal(recalculate('M001'), true, 'first score recalculation runs');
assert.equal(recalculate('M001'), false, 'score recalculation placeholder does not double score');

assert.equal(isPredictionLocked('2026-06-11T19:00:00Z', '2026-06-11T19:00:00Z'), true, 'prediction locks at deadline');
assert.equal(isPredictionLocked('2026-06-11T19:00:00Z', '2026-06-11T18:59:00Z'), false, 'prediction remains open before deadline');

assert.equal(canUpdateResult({ role: 'SUPER_ADMIN' }), true, 'Super Admin can update result');
assert.equal(canUpdateResult({ role: 'GROUP_ADMIN' }), false, 'Group Admin cannot update result');

console.log('Tournament logic tests passed');
