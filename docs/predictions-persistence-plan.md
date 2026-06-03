# Predictions Persistence Plan

## Goal

Move predictions from local state to Firestore while preserving the current UX and enforcing ownership and lock deadlines.

## Collection

`predictions/{userId_matchId}`

## Fields

- `id`
- `userId`
- `groupId`
- `matchId`
- `homeScore`
- `awayScore`
- `createdAt`
- `updatedAt`
- `lockedAt`
- `status`

## Create / Update Flow

1. User must be authenticated.
2. User must be an `ACTIVE` member of the relevant group.
3. Prediction document id must be `${uid}_${matchId}`.
4. User can create or update only their own prediction.
5. Client checks `predictionDeadlineAt` before saving.
6. Firestore Rules must enforce the same lock after match documents are persisted.

## Locking Limitation In Current MVP

The current tournament schedule is stored in a local dataset, not in Firestore match documents. Firestore Security Rules cannot reliably check `predictionDeadlineAt` until `matches/{matchId}` exists in Firestore.

MVP path:

- Keep client-side locking visible and strict.
- Do not deploy broad prediction write rules yet.
- Add Firestore `matches` collection before enabling prediction persistence.

## Future Rules Shape

Rules should allow:

- `ACTIVE` member creates `predictions/{uid_matchId}` only for `request.auth.uid`.
- Same user updates only their own prediction.
- Updates are blocked when `request.time >= get(matches/{matchId}).data.predictionDeadlineAt`.
- Admins can read for scoring, but regular users cannot edit others' predictions.

## Next Implementation Steps

1. Persist `matches/{matchId}` with `predictionDeadlineAt`.
2. Add prediction service methods.
3. Add Firestore rules for prediction ownership and deadline locking.
4. Add scoring job or admin-triggered scoring flow.
5. Recalculate leaderboard after result entry.
