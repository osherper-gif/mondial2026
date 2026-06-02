# MONDIAL 2026 Environments

The project is prepared for two Firebase-backed environments plus local development. No Firebase project is created by this document, and no deploy should happen without explicit approval.

## Environment Strategy

Development:

- Local development and mock/fallback workflows.
- Uses `.env.development` when real local Firebase configuration is needed.
- `VITE_APP_ENV=development`.

Staging:

- Firebase project alias: `staging`.
- Planned Firebase project id: `mondial2026-staging`.
- Used for testing authentication, Firestore profile persistence, and release candidates before production.
- `VITE_APP_ENV=staging`.

Production:

- Firebase project alias: `production`.
- Planned Firebase project id: `mondial2026-prod`.
- Used only for real users.
- `VITE_APP_ENV=production`.

## Firebase Separation

Each environment should use separate Firebase resources:

- Separate Firebase Auth users.
- Separate Firestore database data.
- Separate Hosting target/site.
- Separate Firebase environment variables.

Do not point staging builds at production Firebase credentials.

## Project Aliases

Draft `.firebaserc` aliases:

```json
{
  "projects": {
    "staging": "mondial2026-staging",
    "production": "mondial2026-prod"
  }
}
```

## Future Commands

These commands are documented for future use only. Do not run them during setup phases.

```bash
firebase use staging
firebase deploy --only hosting
```

```bash
firebase use production
firebase deploy --only hosting
```

## Deployment Policy

- No production change should be made before validation in staging.
- Production deploy requires an explicit approval step.
- Firebase credentials must stay in local `.env.*` files or CI secrets, never in source control.
- `.env.*.example` files may include environment names only, not real keys.

## Build Scripts

```bash
npm run dev:development
npm run dev:staging
npm run build:staging
npm run build:production
```

## Remaining Setup

- Create actual Firebase projects only with explicit approval.
- Add real environment variables locally or through CI secrets.
- Configure Firebase Hosting targets when projects exist.
- Validate Auth domains separately for staging and production.
