# Prediction Locking

## Core Model

Each match has:

- `kickoffAt`
- `predictionDeadlineAt`

Default:

```text
predictionDeadlineAt = kickoffAt
```

Users can create or edit a prediction only while:

```text
currentTime < predictionDeadlineAt
```

After `predictionDeadlineAt`, the prediction is locked.

## Enforcement

The frontend may show disabled UI states, but locking must not rely only on the frontend.

Future enforcement should happen in:

- Firestore Security Rules for direct client writes.
- Cloud Functions if prediction writes move through backend logic.

## Match Time Changes

There is no automatic synchronization with FIFA or any sports data provider in the current MVP.

If a match time changes, it must be handled by either:

- Manual update by `SUPER_ADMIN`.
- Future Sports Data API integration.

When `kickoffAt` changes before a match starts, `predictionDeadlineAt` should be recalculated unless an admin explicitly overrides it.

## MVP Status

This phase documents the model only. It does not connect prediction persistence, match persistence, external APIs, or automatic locking jobs.
