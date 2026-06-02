# Tournament Update Plan

## Purpose

This plan defines how Mondial 2026 will keep tournament data current during the MVP and how the same flow can later move to an automated sports data provider.

## Match Status Model

Supported lifecycle:

- `scheduled`: Match exists in the tournament schedule.
- `locked`: Prediction deadline has passed.
- `live`: Match is in progress.
- `finished`: Final score is known.
- `scored`: User prediction points were recalculated and leaderboard was updated.

Required match update fields:

- `kickoffAt`
- `predictionDeadlineAt`
- `status`
- `homeScore`
- `awayScore`
- `winnerTeamId`
- `qualifiedTeamId`
- `sourceUpdatedAt`
- `dataSource`

## Manual MVP Mode

For MVP scale, tournament updates are manual and controlled by an admin:

1. Admin enters the final score.
2. `updateMatchResult` stores `homeScore`, `awayScore`, `winnerTeamId`, `status`, `sourceUpdatedAt`, and `dataSource = manual`.
3. If the match affects knockout progression, `advanceWinnerToNextMatch` updates the relevant slot.
4. `recalculateScoresForMatch` recalculates predictions for that match.
5. `updateLeaderboard` refreshes group rankings.
6. `refreshMatchIntelligence` can update local match context notes when needed.

## updateResult Flow

Input:

- `matchId`
- `homeScore`
- `awayScore`
- admin identity
- update timestamp

Flow:

1. Validate that the match exists.
2. Validate admin authorization.
3. Save the result.
4. Determine winner.
5. Mark status as `finished`.
6. Advance bracket slots if needed.
7. Recalculate scoring.
8. Update leaderboard.
9. Mark scoring state as `scored` after successful recalculation.
10. Write audit log in a future persistence phase.

## Bracket Progression

Knockout matches currently contain placeholder teams. After group standings or knockout winners are known:

- `winnerTeamId` identifies the team that won a completed match.
- `qualifiedTeamId` identifies a team that advanced to a future slot.
- `advanceWinnerToNextMatch` maps the completed match to its next bracket slot.
- `update knockout slots` replaces placeholder labels with the qualified team.

Group-stage qualification is more complex because it depends on points, goal difference, goals scored, and FIFA tie-break rules. In MVP this should remain admin-reviewed before updating knockout slots.

## Scoring And Leaderboard

After result entry:

- `recalculateScoresForMatch` compares each prediction with the final score.
- Exact score and winner points are recalculated according to the rules page.
- `updateLeaderboard` aggregates scores per group.
- A match should only become `scored` after calculation succeeds.

## Match Intelligence Updates

Manual MVP mode:

- Admin can edit local notes or intelligence fields.
- Missing data should stay human-readable, never gibberish or placeholders.

Future Sports Data API mode:

- Pull final scores, live status, team form, ranking, injuries, and head-to-head data from an approved provider.
- Normalize provider data into the same domain model.
- Keep manual override for corrections.

## Manual Vs Automatic Responsibilities

Manual in MVP:

- Results
- Winner and qualified team confirmation
- Knockout slot updates
- Scoring trigger
- Leaderboard recalculation trigger
- Match intelligence corrections

Future automation:

- Live match status
- Final score ingestion
- Bracket progression suggestions
- Automatic scoring after result confirmation
- Sports data intelligence refresh

## Non-Goals For This Phase

- No external API integration.
- No Firestore rules changes.
- No production deploy.
- No automatic scoring persistence yet.
