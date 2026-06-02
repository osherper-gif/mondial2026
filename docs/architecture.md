# MONDIAL 2026 Architecture

## Domain Model

The application now separates domain contracts from UI components under `src/domain/`.

Domain files:

- `user.ts`: `User`, `UserProfile`, role types, and user status types.
- `group.ts`: `Group`, `ManagedGroup`, `GroupMembership`, group status, membership role, and membership status.
- `match.ts`: `Team`, `Match`, match status, and tournament stage.
- `prediction.ts`: `Prediction`.
- `leaderboard.ts`: `LeaderboardEntry`.

`src/types/index.ts` remains as a compatibility barrel so existing UI imports keep working while the domain layer becomes the source of truth.

## Service Layer

The service layer lives under `src/services/` and is mock-backed in this phase.

Services:

- `authService.ts`: mock sign-in, sign-out, and current user access.
- `userService.ts`: user listing and lookup.
- `groupService.ts`: group lookup and membership lookup.
- `predictionService.ts`: prediction listing and lookup.
- `leaderboardService.ts`: leaderboard access.
- `permissionsService.ts`: permission helpers for admin and group access.
- `firebase.ts`: explicit placeholder with no Firebase SDK or credentials.

These services are intentionally small and UI-neutral. Firebase can replace their internal implementation later without changing screen components.

## Authentication Flow

Current flow:

1. UI calls the existing app context login behavior.
2. Mock auth uses `MOCK_CURRENT_USER`.
3. Route guards check login state and user role.

Target flow:

1. Firebase Auth signs in the user with Google.
2. `authService` maps the Firebase user to an application `UserProfile`.
3. `userService` loads profile and status from the database.
4. `groupService` loads group memberships.
5. `permissionsService` answers access decisions from profile and memberships.

No Firebase SDK is connected in this phase.

## Roles

Current UI roles:

- `super_admin`
- `group_admin`
- `user`

Future application profile roles:

- `SUPER_ADMIN`
- `GROUP_ADMIN`
- `USER`

`SUPER_ADMIN` has full access. `GROUP_ADMIN` can manage only groups where they have an active admin membership. `USER` has standard member access.

## Group Membership Model

The architecture uses `GroupMembership` for membership and permission decisions.

Membership fields:

- `id`
- `groupId`
- `userId`
- `role`
- `status`
- `joinedAt`
- `approvedBy`

The model supports users belonging to multiple groups. Permission helpers do not rely on `primaryGroupId`.

## Future Firebase Integration

Firebase preparation is limited to a placeholder service and environment contract.

Expected environment variables:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Future implementation plan:

1. Install Firebase SDK.
2. Replace `src/services/firebase.ts` placeholder with initialization from `import.meta.env`.
3. Keep service method signatures stable.
4. Move auth persistence into `authService`.
5. Store user profiles, groups, memberships, predictions, matches, and leaderboard data in Firebase-backed repositories.
6. Enforce permissions in both UI route guards and Firebase security rules.
