import fs from 'node:fs';

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'mondial2026-staging';
const accessToken = process.env.FIRESTORE_IMPORT_ACCESS_TOKEN || process.env.GOOGLE_OAUTH_ACCESS_TOKEN;

if (!accessToken) {
  console.error('Missing FIRESTORE_IMPORT_ACCESS_TOKEN. Generate an OAuth access token for the staging project and rerun this script.');
  process.exit(1);
}

const source = fs.readFileSync('src/data/tournament2026.ts', 'utf8');
const match = source.match(/export const WORLD_CUP_2026_MATCHES: Match\[] = ([\s\S]*?);\n\nexport const TEAM_INTELLIGENCE/);

if (!match) {
  console.error('Could not find WORLD_CUP_2026_MATCHES in src/data/tournament2026.ts');
  process.exit(1);
}

const matches = JSON.parse(match[1]);

const toFirestoreValue = (value) => {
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
            .map(([key, nestedValue]) => [key, toFirestoreValue(nestedValue)])
            .filter(([, nestedValue]) => Boolean(nestedValue)),
        ),
      },
    };
  }
  return null;
};

const toPersistedStatus = (status) => {
  if (['LOCKED', 'LIVE', 'FINISHED', 'SCORED'].includes(status)) return status;
  if (status === 'locked') return 'LOCKED';
  if (status === 'live') return 'LIVE';
  if (status === 'finished') return 'FINISHED';
  if (status === 'scored') return 'SCORED';
  return 'SCHEDULED';
};

const normalizeMatch = (rawMatch) => {
  const kickoffAt = rawMatch.kickoffAt || rawMatch.dateTime;
  return {
    matchId: rawMatch.matchId || rawMatch.id,
    stage: rawMatch.stage,
    group: rawMatch.group || null,
    homeTeam: rawMatch.homeTeam || rawMatch.teamA,
    awayTeam: rawMatch.awayTeam || rawMatch.teamB,
    teamA: rawMatch.teamA,
    teamB: rawMatch.teamB,
    kickoffAt,
    predictionDeadlineAt: rawMatch.predictionDeadlineAt || kickoffAt,
    predictionDeadlineAtMs: new Date(rawMatch.predictionDeadlineAt || kickoffAt).getTime(),
    stadium: rawMatch.stadium || rawMatch.venue,
    city: rawMatch.city || '',
    venue: rawMatch.venue,
    dateTime: rawMatch.dateTime || kickoffAt,
    status: toPersistedStatus(rawMatch.status),
    homeScore: rawMatch.homeScore ?? rawMatch.scoreA ?? null,
    awayScore: rawMatch.awayScore ?? rawMatch.scoreB ?? null,
    winnerTeamId: rawMatch.winnerTeamId || null,
    qualifiedTeamId: rawMatch.qualifiedTeamId || null,
    dataSource: rawMatch.dataSource || 'manual',
    sourceUpdatedAt: new Date().toISOString(),
  };
};

const patchMatch = async (normalizedMatch) => {
  const fields = Object.fromEntries(
    Object.entries(normalizedMatch)
      .map(([key, value]) => [key, toFirestoreValue(value)])
      .filter(([, value]) => Boolean(value)),
  );
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/matches/${normalizedMatch.matchId}`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to import ${normalizedMatch.matchId}: ${response.status} ${text}`);
  }
};

for (const rawMatch of matches) {
  await patchMatch(normalizeMatch(rawMatch));
}

console.log(`Imported ${matches.length} matches into ${projectId}`);
