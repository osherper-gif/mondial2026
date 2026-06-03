import fs from 'node:fs';
import path from 'node:path';
import {
  buildTournamentSimulation,
  loadTournamentMatches,
  validateSimulation,
} from './tournament-simulation-lib.mjs';

const STATE_DIR = path.join('scripts', '.simulation-state');
const COLLECTIONS = ['matches', 'predictions', 'scores', 'leaderboards', 'crowdPredictions', 'groupMessages'];
const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || readEnv('VITE_FIREBASE_PROJECT_ID');
const appEnv = process.env.VITE_APP_ENV || readEnv('VITE_APP_ENV');
const accessToken = process.env.FIRESTORE_IMPORT_ACCESS_TOKEN || process.env.GOOGLE_OAUTH_ACCESS_TOKEN;

function readEnv(key) {
  if (!fs.existsSync('.env.staging')) return '';
  const line = fs.readFileSync('.env.staging', 'utf8')
    .split(/\r?\n/)
    .find((entry) => entry.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

function assertStaging() {
  if (appEnv !== 'staging' && projectId !== 'mondial2026-staging') {
    throw new Error(`Refusing to run outside staging. VITE_APP_ENV=${appEnv || '(missing)'} project=${projectId || '(missing)'}`);
  }
  if (projectId !== 'mondial2026-staging') {
    throw new Error(`Refusing to run against non-staging project: ${projectId || '(missing)'}`);
  }
  if (!accessToken) {
    throw new Error('Missing FIRESTORE_IMPORT_ACCESS_TOKEN or GOOGLE_OAUTH_ACCESS_TOKEN. No Firestore data was changed.');
  }
}

const documentBase = () => `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

async function firestore(pathname, options = {}) {
  const response = await fetch(`${documentBase()}/${pathname}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${options.method || 'GET'} ${pathname} failed: ${response.status} ${text}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

function toFirestoreValue(value) {
  if (value === undefined) return null;
  if (value === null) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: value } : { doubleValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue).filter(Boolean) } };
  if (typeof value === 'object') {
    return {
      mapValue: {
        fields: Object.fromEntries(
          Object.entries(value)
            .map(([key, nested]) => [key, toFirestoreValue(nested)])
            .filter(([, nested]) => Boolean(nested)),
        ),
      },
    };
  }
  return null;
}

function fromFirestoreValue(value) {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('booleanValue' in value) return value.booleanValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(fromFirestoreValue);
  if ('mapValue' in value) return fromFirestoreFields(value.mapValue.fields || {});
  return undefined;
}

function fromFirestoreFields(fields = {}) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, fromFirestoreValue(value)]));
}

function toFirestoreFields(data) {
  return Object.fromEntries(
    Object.entries(data)
      .map(([key, value]) => [key, toFirestoreValue(value)])
      .filter(([, value]) => Boolean(value)),
  );
}

async function listCollection(collectionId) {
  const docs = [];
  let pageToken = '';

  do {
    const result = await firestore(`${collectionId}?pageSize=300${pageToken ? `&pageToken=${pageToken}` : ''}`).catch((error) => {
      if (String(error.message).includes('404')) return { documents: [] };
      throw error;
    });
    docs.push(...(result.documents || []));
    pageToken = result.nextPageToken || '';
  } while (pageToken);

  return docs;
}

async function countCollections() {
  const counts = {};
  for (const collectionId of COLLECTIONS) {
    counts[collectionId] = (await listCollection(collectionId)).length;
  }
  return counts;
}

async function patchDoc(collectionId, docId, data) {
  await firestore(`${collectionId}/${docId}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(data) }),
  });
}

async function getDocsByIds(collectionId, ids) {
  const docs = {};
  for (const id of ids) {
    const result = await firestore(`${collectionId}/${id}`).catch((error) => {
      if (String(error.message).includes('404')) return null;
      throw error;
    });
    docs[id] = result ? fromFirestoreFields(result.fields || {}) : null;
  }
  return docs;
}

function simulationPrediction(userId, match, homeScorePrediction, awayScorePrediction, simulationRunId) {
  const id = `${userId}_${match.id}`;
  const now = new Date().toISOString();
  return {
    id,
    userId,
    groupId: 'sigmabit',
    matchId: match.id,
    homeScorePrediction,
    awayScorePrediction,
    scoreA: homeScorePrediction,
    scoreB: awayScorePrediction,
    createdAt: now,
    updatedAt: now,
    status: 'LOCKED',
    lockedAt: now,
    savedAt: now,
    isSimulation: true,
    simulationRunId,
  };
}

function scorePrediction(match, prediction, simulationRunId) {
  const winnerPoints = Math.sign(match.homeScore - match.awayScore) === Math.sign(prediction.homeScorePrediction - prediction.awayScorePrediction) && match.homeScore !== match.awayScore ? 5 : 0;
  const drawPoints = match.homeScore === match.awayScore && prediction.homeScorePrediction === prediction.awayScorePrediction ? 5 : 0;
  const goalDifferencePoints = (match.homeScore - match.awayScore) === (prediction.homeScorePrediction - prediction.awayScorePrediction) ? 5 : 0;
  const exactScorePoints = match.homeScore === prediction.homeScorePrediction && match.awayScore === prediction.awayScorePrediction ? 10 : 0;
  const advancementPoints = winnerPoints > 0 ? 10 : 0;
  return {
    id: prediction.id,
    userId: prediction.userId,
    groupId: prediction.groupId,
    matchId: prediction.matchId,
    winnerPoints,
    drawPoints,
    goalDifferencePoints,
    exactScorePoints,
    advancementPoints,
    totalPoints: winnerPoints + drawPoints + goalDifferencePoints + exactScorePoints + advancementPoints,
    calculatedAt: new Date().toISOString(),
    isSimulation: true,
    simulationRunId,
  };
}

function leaderboardFromScores(scores, simulationRunId) {
  const rows = new Map();
  for (const score of scores) {
    const row = rows.get(score.userId) || {
      id: `sigmabit_${score.userId}`,
      groupId: 'sigmabit',
      userId: score.userId,
      userDisplayName: score.userId,
      totalPoints: 0,
      exactPredictions: 0,
      correctWinners: 0,
      correctDraws: 0,
      rank: 0,
      updatedAt: new Date().toISOString(),
      isSimulation: true,
      simulationRunId,
    };
    row.totalPoints += score.totalPoints;
    row.exactPredictions += score.exactScorePoints > 0 ? 1 : 0;
    row.correctWinners += score.winnerPoints > 0 || score.advancementPoints > 0 ? 1 : 0;
    row.correctDraws += score.drawPoints > 0 ? 1 : 0;
    rows.set(score.userId, row);
  }

  return [...rows.values()]
    .sort((a, b) => b.totalPoints - a.totalPoints || a.userId.localeCompare(b.userId))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

async function main() {
  assertStaging();

  const simulationRunId = `sim_${new Date().toISOString().replace(/[:.]/g, '-')}`;
  fs.mkdirSync(STATE_DIR, { recursive: true });

  const beforeCounts = await countCollections();
  const sourceMatches = loadTournamentMatches();
  const simulation = buildTournamentSimulation(sourceMatches);
  const errors = validateSimulation(simulation);
  if (errors.length) {
    throw new Error(`Simulation validation failed:\n${errors.join('\n')}`);
  }

  const matchIds = simulation.simulationMatches.map((match) => match.id);
  const originalMatches = await getDocsByIds('matches', matchIds);
  const statePath = path.join(STATE_DIR, `${simulationRunId}.json`);
  fs.writeFileSync(statePath, JSON.stringify({ simulationRunId, beforeCounts, originalMatches }, null, 2));

  for (const match of simulation.simulationMatches) {
    await patchDoc('matches', match.id, {
      ...match,
      matchId: match.id,
      isSimulation: true,
      simulationRunId,
    });
  }

  const scoredMatches = simulation.simulationMatches.slice(0, 12);
  const predictions = [];
  for (const userId of ['simulation-user-1', 'simulation-user-2', 'simulation-user-3']) {
    for (const match of scoredMatches) {
      predictions.push(simulationPrediction(userId, match, match.homeScore, Math.max(0, match.awayScore - 1), simulationRunId));
    }
  }

  for (const prediction of predictions) {
    await patchDoc('predictions', prediction.id, prediction);
  }

  const scores = predictions.map((prediction) => scorePrediction(
    simulation.simulationMatches.find((match) => match.id === prediction.matchId),
    prediction,
    simulationRunId,
  ));

  for (const score of scores) {
    await patchDoc('scores', score.id, score);
  }

  for (const row of leaderboardFromScores(scores, simulationRunId)) {
    await patchDoc('leaderboards', row.id, row);
  }

  const afterCounts = await countCollections();
  console.log(JSON.stringify({
    simulationRunId,
    statePath,
    beforeCounts,
    afterCounts,
    matchesSimulated: simulation.simulationMatches.length,
    groupMatches: simulation.simulationMatches.filter((match) => match.stage === 'group').length,
    knockoutMatches: simulation.simulationMatches.filter((match) => match.stage !== 'group').length,
    championTeam: simulation.championTeam,
    thirdPlaceTeam: simulation.thirdPlaceTeam,
    predictionsCreated: predictions.length,
    scoresCreated: scores.length,
    leaderboardRows: leaderboardFromScores(scores, simulationRunId).length,
  }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
