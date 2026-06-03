# Night Run QA - 2026-06-03

## Scope

Staging hardening run for Mondial 2026. Production was not touched.

## Baseline

- Branch: `develop`
- Initial git status: clean
- Baseline `npm run build`: pass
- Baseline `npm run build:staging`: pass

## Areas Checked

- Auth routing and protected routes
- Profile setup routing
- Groups hub at `/groups`
- Sigmabit group page at `/groups/sigmabit`
- Group admin page at `/groups/sigmabit/admin`
- Predictions page and match preview accordion
- Group messages page
- Mobile-safe match preview behavior
- Desktop layout structure
- Firestore rules for users, groups, memberships, and messages
- Tournament update service skeleton
- Prediction persistence requirements

## Bugs Found

- `/groups` still carried explanatory content that mixed group hub behavior with internal group flow.
- Group admin UI was operating on local user mocks only and displayed technical/mock copy.
- Group messages were in-memory only and displayed technical MVP copy.
- Firestore rules did not include `groupMessages`.
- Group admins could not read group membership lists through rules.
- Prediction persistence cannot be safely enabled until `matches/{matchId}` exists in Firestore for deadline enforcement.
- Match preview needed a gentle scroll after opening on mobile.

## Fixes Completed

- Cleaned `/groups` so it only shows available groups, membership status, participant count, and join/enter action.
- Reworked group admin UI around `GroupMembership` records:
  - Active members
  - Pending requests
  - Blocked users
  - Approve
  - Block
  - Remove from group
  - Promote to `GROUP_ADMIN`
  - Demote to `USER`
  - Last active admin protection
- Added Firestore-backed `groupMessagesService` with local fallback.
- Added `groupMessages` Firestore rules for active members and admins.
- Allowed group admins to read memberships for their group.
- Added user-friendly group messages page with create and remove behavior.
- Cleaned Sigmabit group page copy.
- Added mobile `scrollIntoView` behavior for match preview accordion.
- Added tournament logic tests through `npm test`.
- Added `docs/predictions-persistence-plan.md`.

## Remaining Mock / Local Areas

- Leaderboard is still mock/local.
- Predictions are still local and require Firestore `matches` before persistence rules can safely enforce deadlines.
- Match intelligence is local static data.
- Scoring recalculation is a placeholder flow.
- Some admin display names for Firestore-only users show shortened user id unless the user exists in local mock/profile context.

## Firestore Rules

Changed in this run:

- `groupMemberships` read now allows `GROUP_ADMIN` of the same group.
- `groupMessages` added with:
  - Active group members can read.
  - Active group members can create their own active message.
  - Owner, group admin, or super admin can mark a message as deleted.
  - Hard delete remains disabled.

## Accessibility / Layout Notes

- Major buttons remain keyboard-focusable native buttons.
- Group hub and admin controls use visible button labels.
- Match preview remains inline, not overlay-based.
- Bottom navigation padding remains controlled by the app shell.

## Known Risks

- Firestore query/index behavior should be monitored after first real message volume; message sorting is currently client-side to avoid a composite index requirement.
- Membership admin actions rely on Firestore rules and may fail for users without correct admin membership state.
- Production readiness still requires full QA, real scoring persistence, prediction persistence, and production-specific rules review.

## Recommended Next Phase

Persist `matches/{matchId}` and then implement prediction persistence with deadline-enforced Firestore rules.
