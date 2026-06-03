import fs from 'node:fs';
import path from 'node:path';

const STATE_DIR = path.join('scripts', '.simulation-state');
const SIM_COLLECTIONS = ['predictions', 'scores', 'leaderboards', 'crowdPredictions', 'groupMessages'];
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
    throw new Error(`Refusing to clean outside staging. VITE_APP_ENV=${appEnv || '(missing)'} project=${projectId || '(missing)'}`);
  }
  if (projectId !== 'mondial2026-staging') {
    throw new Error(`Refusing to clean non-staging project: ${projectId || '(missing)'}`);
  }
  if (!accessToken) {
    throw new Error('Missing FIRESTORE_IMPORT_ACCESS_TOKEN or GOOGLE_OAUTH_ACCESS_TOKEN. No cleanup was run.');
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

function toFirestoreFields(data) {
  return Object.fromEntries(
    Object.entries(data)
      .map(([key, value]) => [key, toFirestoreValue(value)])
      .filter(([, value]) => Boolean(value)),
  );
}

async function patchDoc(collectionId, docId, data) {
  await firestore(`${collectionId}/${docId}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFirestoreFields(data) }),
  });
}

async function deleteDoc(collectionId, docId) {
  await firestore(`${collectionId}/${docId}`, { method: 'DELETE' });
}

async function runQuery(collectionId, fieldName, value) {
  const response = await fetch(`${documentBase()}:runQuery`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: {
          fieldFilter: {
            field: { fieldPath: fieldName },
            op: 'EQUAL',
            value: typeof value === 'boolean' ? { booleanValue: value } : { stringValue: value },
          },
        },
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Query ${collectionId}.${fieldName} failed: ${response.status} ${text}`);
  }

  const rows = await response.json();
  return rows.map((row) => row.document).filter(Boolean);
}

function resolveStatePath() {
  const runIdArg = process.argv.find((arg) => arg.startsWith('--run-id='));
  if (runIdArg) {
    return path.join(STATE_DIR, `${runIdArg.slice('--run-id='.length)}.json`);
  }

  if (!fs.existsSync(STATE_DIR)) {
    throw new Error('No simulation state directory found.');
  }

  const files = fs.readdirSync(STATE_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => ({ file, mtime: fs.statSync(path.join(STATE_DIR, file)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);

  if (!files.length) throw new Error('No simulation state file found.');
  return path.join(STATE_DIR, files[0].file);
}

function docId(documentName) {
  return documentName.split('/').pop();
}

async function main() {
  assertStaging();

  const statePath = resolveStatePath();
  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  const simulationRunId = state.simulationRunId;
  if (!simulationRunId) throw new Error('State file is missing simulationRunId.');

  let restoredMatches = 0;
  let deletedSimulationDocs = 0;

  for (const [matchId, original] of Object.entries(state.originalMatches || {})) {
    if (original) {
      await patchDoc('matches', matchId, original);
    } else {
      await deleteDoc('matches', matchId).catch(() => undefined);
    }
    restoredMatches += 1;
  }

  for (const collectionId of SIM_COLLECTIONS) {
    const byRunId = await runQuery(collectionId, 'simulationRunId', simulationRunId);
    const byFlag = await runQuery(collectionId, 'isSimulation', true);
    const names = new Set([...byRunId, ...byFlag].map((document) => document.name));

    for (const name of names) {
      await deleteDoc(collectionId, docId(name));
      deletedSimulationDocs += 1;
    }
  }

  const remaining = {};
  for (const collectionId of ['matches', ...SIM_COLLECTIONS]) {
    remaining[collectionId] = {
      simulationRunId: (await runQuery(collectionId, 'simulationRunId', simulationRunId)).length,
      isSimulation: (await runQuery(collectionId, 'isSimulation', true)).length,
    };
  }

  console.log(JSON.stringify({
    simulationRunId,
    restoredMatches,
    deletedSimulationDocs,
    remainingSimulationMarkers: remaining,
  }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
