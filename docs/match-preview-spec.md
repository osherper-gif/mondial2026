# Match Preview Specification

## Goal

When a user opens a match in the future, the app should show useful context before they submit or edit a prediction.

No external API is implemented in this phase.

## Planned Content

Match preview should include:

- Match details.
- Kickoff time.
- Stadium.
- Probable lineups.
- Squads.
- Injured or suspended players.
- Recent results for each national team.
- Head-to-head history.
- FIFA ranking.
- Form and performance indicators.
- Notes that may affect the result.

## Data Source Strategy

MVP:

- Manual admin-provided match data.
- Optional static or mock preview content.

Future:

- Sports Data API for lineups, squads, injuries, form, rankings, and match context.

## UI Guidance

The first implementation can be a placeholder view connected from match cards or prediction rows. It should avoid blocking prediction workflows if preview data is missing.

## MVP Status

This phase creates the specification only. It does not add external API calls, provider credentials, scheduled sync, or match preview persistence.
