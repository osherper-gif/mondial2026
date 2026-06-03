import assert from 'node:assert/strict';

const SCORING_RULES = {
  winner: 5,
  draw: 5,
  goalDifference: 5,
  exactScore: 10,
  advancement: 10,
};

const match = {
  id: 'M001',
  group: 'sigmabit',
  teamA: { code: 'MEX', name: 'Mexico' },
  teamB: { code: 'RSA', name: 'South Africa' },
  homeScore: 2,
  awayScore: 1,
  qualifiedTeamId: 'MEX',
};

const prediction = (userId, home, away) => ({
  id: `${userId}_M001`,
  userId,
  groupId: 'sigmabit',
  matchId: 'M001',
  homeScorePrediction: home,
  awayScorePrediction: away,
  scoreA: home,
  scoreB: away,
});

const winnerSide = (home, away) => {
  if (home === away) return 'draw';
  return home > away ? 'home' : 'away';
};

const predictedWinnerTeamId = (matchToScore, userPrediction) => {
  const side = winnerSide(userPrediction.homeScorePrediction, userPrediction.awayScorePrediction);
  if (side === 'draw') return null;
  return side === 'home' ? matchToScore.teamA.code : matchToScore.teamB.code;
};

const calculatePredictionScore = (matchToScore, userPrediction) => {
  const actualWinner = winnerSide(matchToScore.homeScore, matchToScore.awayScore);
  const predictedWinner = winnerSide(userPrediction.homeScorePrediction, userPrediction.awayScorePrediction);
  const actualDifference = matchToScore.homeScore - matchToScore.awayScore;
  const predictedDifference = userPrediction.homeScorePrediction - userPrediction.awayScorePrediction;
  const exactScore = matchToScore.homeScore === userPrediction.homeScorePrediction
    && matchToScore.awayScore === userPrediction.awayScorePrediction;

  const winnerPoints = actualWinner !== 'draw' && predictedWinner === actualWinner ? SCORING_RULES.winner : 0;
  const drawPoints = actualWinner === 'draw' && predictedWinner === 'draw' ? SCORING_RULES.draw : 0;
  const goalDifferencePoints = actualDifference === predictedDifference ? SCORING_RULES.goalDifference : 0;
  const exactScorePoints = exactScore ? SCORING_RULES.exactScore : 0;
  const advancementPoints = matchToScore.qualifiedTeamId
    && predictedWinnerTeamId(matchToScore, userPrediction) === matchToScore.qualifiedTeamId
    ? SCORING_RULES.advancement
    : 0;

  return {
    id: `${userPrediction.userId}_${matchToScore.id}`,
    userId: userPrediction.userId,
    winnerPoints,
    drawPoints,
    goalDifferencePoints,
    exactScorePoints,
    advancementPoints,
    totalPoints: winnerPoints + drawPoints + goalDifferencePoints + exactScorePoints + advancementPoints,
  };
};

const calculateLeaderboard = (scores) => Array.from(scores
  .reduce((map, score) => {
    const current = map.get(score.userId) || {
      userId: score.userId,
      totalPoints: 0,
      exactPredictions: 0,
      correctWinners: 0,
      correctDraws: 0,
    };
    current.totalPoints += score.totalPoints;
    current.exactPredictions += score.exactScorePoints > 0 ? 1 : 0;
    current.correctWinners += score.winnerPoints > 0 || score.advancementPoints > 0 ? 1 : 0;
    current.correctDraws += score.drawPoints > 0 ? 1 : 0;
    map.set(score.userId, current);
    return map;
  }, new Map())
  .values())
  .sort((a, b) => b.totalPoints - a.totalPoints || b.exactPredictions - a.exactPredictions)
  .map((entry, index) => ({ ...entry, rank: index + 1 }));

const upsertScore = (store, score) => {
  store.set(score.id, score);
  return store;
};

const exact = calculatePredictionScore(match, prediction('u1', 2, 1));
assert.equal(exact.winnerPoints, 5, 'winner correct awards 5');
assert.equal(exact.goalDifferencePoints, 5, 'goal difference correct awards 5');
assert.equal(exact.exactScorePoints, 10, 'exact score awards 10');
assert.equal(exact.advancementPoints, 10, 'advancement awards 10');
assert.equal(exact.totalPoints, 30, 'exact winner with advancement totals all relevant points');

const winnerOnly = calculatePredictionScore(match, prediction('u2', 3, 1));
assert.equal(winnerOnly.winnerPoints, 5, 'correct winner awards 5');
assert.equal(winnerOnly.goalDifferencePoints, 0, 'wrong goal difference awards 0');
assert.equal(winnerOnly.exactScorePoints, 0, 'wrong exact score awards 0');

const drawMatch = { ...match, homeScore: 1, awayScore: 1, qualifiedTeamId: undefined };
const drawScore = calculatePredictionScore(drawMatch, prediction('u3', 0, 0));
assert.equal(drawScore.drawPoints, 5, 'draw correct awards 5');
assert.equal(drawScore.goalDifferencePoints, 5, 'draw goal difference awards 5');

const ranking = calculateLeaderboard([winnerOnly, exact, drawScore]);
assert.equal(ranking[0].userId, 'u1', 'leaderboard orders by total points');
assert.equal(ranking[0].rank, 1, 'leaderboard assigns rank 1');

const scoreStore = new Map();
upsertScore(scoreStore, exact);
upsertScore(scoreStore, { ...exact, totalPoints: exact.totalPoints });
assert.equal(scoreStore.size, 1, 'score upsert does not double score');
assert.equal(scoreStore.get(exact.id).totalPoints, 30, 'upsert keeps one score total');

console.log('Scoring tests passed');


