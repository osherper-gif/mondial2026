import assert from 'node:assert/strict';
import {
  buildTournamentSimulation,
  loadTournamentMatches,
  validateSimulation,
} from '../../scripts/tournament-simulation-lib.mjs';

const matches = loadTournamentMatches();
const simulation = buildTournamentSimulation(matches);
const errors = validateSimulation(simulation);

assert.equal(matches.length, 104, 'dataset contains 104 matches');
assert.equal(matches.filter((match) => match.stage === 'group').length, 72, 'dataset contains 72 group matches');
assert.deepEqual(errors, [], 'full tournament simulation has no validation errors');
assert.ok(simulation.championTeam, 'simulation determines champion');
assert.ok(simulation.thirdPlaceTeam, 'simulation determines third place');

const final = simulation.simulationMatches.find((match) => match.id === 'M104');
assert.ok(final);
assert.notEqual(final.teamA.displayNameHe, 'זהות הנבחרת תיקבע בהמשך', 'final home team is resolved');
assert.notEqual(final.teamB.displayNameHe, 'זהות הנבחרת תיקבע בהמשך', 'final away team is resolved');

for (const event of simulation.advancementLog) {
  assert.notEqual(event.winnerTeamId, event.loserTeamId, `${event.matchId} loser does not advance as winner`);
}

console.log('Full tournament simulation tests passed');
