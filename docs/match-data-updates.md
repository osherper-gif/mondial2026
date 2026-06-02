# Match Data Updates

## Source Of Truth

MVP source of truth:

- `SUPER_ADMIN` manually creates and updates matches.

Future source of truth:

- Sports Data API integration.

No external sports API is implemented in this phase.

## Match Fields

Planned match record fields:

- `matchId`
- `homeTeamId`
- `awayTeamId`
- `kickoffAt`
- `venue`
- `stage`
- `status`
- `predictionDeadlineAt`
- `dataUpdatedAt`
- `dataSource`

## Kickoff Changes

If `kickoffAt` changes:

- `predictionDeadlineAt` should update to match the new kickoff time while the match has not started.
- If a match already started, prediction deadlines must remain locked.
- A future notification or visible change notice should tell users that match timing changed.

## Data Sources

Suggested `dataSource` values:

- `manual_admin`
- `sports_data_api`

## MVP Status

This phase is documentation only. Match persistence, admin match editing, user notifications, and Sports Data API integration are not implemented yet.
