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

## Expected MVP Scale

The expected MVP scale is approximately 70 users in the Sigmabit group.

Architecture implications:

- Firebase Auth and Firestore are sufficient for this load.
- A dedicated backend is not required for the MVP.
- Complex performance optimization is not required at this stage.
- Firestore indexes should stay simple and driven by actual query needs.
- Ranking and score calculations can run in the client or service layer during the first MVP stage.
- If the app grows to hundreds or thousands of users, or many active groups, score and leaderboard calculations should move to Cloud Functions.
- Avoid over-engineering until the product has scale signals that justify more infrastructure.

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

## Phase 4 Router & Authorization Refactor

Routing now lives under `src/routes/` instead of inside `App.tsx`.

Route files:

- `routePaths.ts`: central route path constants.
- `AppRoutes.tsx`: route declarations and shell rendering.
- `ProtectedRoute.tsx`: authenticated-user and profile-completion guard.
- `AdminRoute.tsx`: admin authorization guard.

`ProtectedRoute` checks the current app context user before rendering protected screens. It redirects anonymous users to `/` and redirects users with incomplete profile fields to `/profile-setup`. The current mock user model already includes `firstName`, `lastName`, and `phone`; if future auth data is partial, this guard is the fallback boundary before entering protected screens.

`AdminRoute` accepts `requiredRole` as `SUPER_ADMIN` or `GROUP_ADMIN` and delegates access checks to `permissionsService`. `SUPER_ADMIN` can access all admin screens. `GROUP_ADMIN` can access the group admin screen. Regular users are redirected to `/home`.

Role normalization is handled by `normalizeRole()` in `permissionsService`. It temporarily supports legacy UI/mock roles (`admin`, `super_admin`, `group_admin`, `user`) and maps them into the future role model (`SUPER_ADMIN`, `GROUP_ADMIN`, `USER`).

Group membership compatibility is handled by `groupIdToMockMembership()`. This converts the current single `groupId` mock field into a temporary `GroupMembership` shape so authorization can move toward the multi-group model without breaking existing mock data. This compatibility path should be removed once Firebase/Firestore provides real memberships.

Remaining debt before Firebase:

- Some UI components still navigate to the legacy `/admin` path; routing redirects it to `/group-admin` for compatibility.
- Existing mock user records still carry a single `groupId`.
- App context still owns auth state directly instead of subscribing to `authService`.
- Firebase security rules still need to mirror these route-level permissions.

## Phase 5 Firebase Auth

Firebase SDK is installed for Authentication only. Firestore is intentionally not connected in this phase.

Firebase configured mode:

- `src/services/firebase.ts` reads Vite environment variables from `import.meta.env`.
- `firebaseApp`, `firebaseAuth`, `googleProvider`, and `isFirebaseConfigured` are exported.
- When every Firebase environment variable is present, `authService.signInWithGoogle()` uses `signInWithPopup(firebaseAuth, googleProvider)`.
- `authService.signOutUser()` uses Firebase Auth sign-out.
- `authService.subscribeToAuthChanges()` subscribes with `onAuthStateChanged`.
- Firebase users are mapped to temporary in-memory app users until profile persistence exists.

Mock/fallback mode:

- If Firebase environment variables are missing, `isFirebaseConfigured` is `false`.
- The app does not crash.
- `signInWithGoogle()` falls back to the existing mock user so Claude's UI and mock workflows continue to run locally.
- `subscribeToAuthChanges()` returns a no-op unsubscribe function and does not auto-login a user.

Temporary profile behavior:

- Google Auth provides `uid`, email, display name, and photo URL.
- Because Firestore profile persistence is not connected, `firstName`, `lastName`, and `phone` remain empty for Firebase-authenticated users.
- `ProtectedRoute` redirects users with incomplete profile fields to `/profile-setup`.

Why Firestore is not connected yet:

- No collections, writes, security rules, or profile persistence are introduced in Phase 5.
- This keeps authentication isolated from database design and avoids committing security-sensitive data-access behavior before the profile model is finalized.

Next phase:

- Add profile persistence for `UserProfile`.
- Save and load `firstName`, `lastName`, `phone`, role, status, and timestamps.
- Replace temporary in-memory Firebase user mapping with persisted profile reads.

## Phase 6 Firestore User Profile Persistence

Firestore is connected only for profile and basic Sigmabit group membership persistence.

Prepared collections:

- `users/{uid}`
- `groups/{groupId}`
- `groupMemberships/{membershipId}`

Default Sigmabit group:

- `id`: `sigmabit`
- `name`: `סיגמאביט`
- `description`: `קבוצת ניחושי מונדיאל 2026 של סיגמאביט`
- `inviteCode`: `SIGMABIT2026`
- `status`: `ACTIVE`
- `createdBy`: `system`

Profile completion flow:

1. Google Auth creates a temporary in-memory user.
2. App context checks Firestore for `users/{uid}` when Firebase is configured.
3. If a complete profile exists, it is mapped into the UI-compatible `User` shape.
4. If the profile is missing or incomplete, `ProtectedRoute` sends the user to `/profile-setup`.
5. Profile setup validates `firstName`, `lastName`, `phone`, and terms acceptance.
6. On save, the app ensures the default Sigmabit group exists.
7. The app writes `users/{uid}` and `groupMemberships/{sigmabit_uid}`.
8. The user is updated in memory and routed to `/home`.

Mock fallback mode:

- If Firebase is not configured, profile setup remains in-memory.
- Firestore service methods return safely without crashing.
- Existing mock data remains available for local UI work.

Remaining debt:

- Firestore Security Rules are still a draft and are not active yet.
- Match, prediction, score, leaderboard, and admin-management persistence are not connected.
- Profile writes currently happen directly from the client and must be protected by rules before production use.
- Existing UI still consumes a compatibility `User` shape while Firestore stores `UserProfile`.

## Phase 6.5 Multi Environment Setup

The project is prepared for separated development, staging, and production modes.

Development:

- `VITE_APP_ENV=development`.
- Used for local work and mock/fallback flows.
- Non-production environment badge is visible.

Staging:

- `VITE_APP_ENV=staging`.
- Planned Firebase project id: `mondial2026-staging`.
- Used for Auth, Firestore, and Hosting validation before production.
- Non-production environment badge is visible.

Production:

- `VITE_APP_ENV=production`.
- Planned Firebase project id: `mondial2026-prod`.
- Used for real users only.
- Environment badge is hidden.

Firebase separation:

- Auth, Firestore, and Hosting should be separate per environment.
- Staging credentials must never point to production Firebase resources.
- Production credentials must not be stored in source control.

Deploy policy:

- No deploy happens from setup phases.
- No production deployment should happen before staging validation.
- Production deploy requires explicit approval.
- Firebase project creation and hosting target setup require explicit approval.

## Phase 6.6 Super Admin Identity

Primary Super Admin:

- Name: Osher Peretz
- Email: `osherper@gmail.com`

MVP role assignment:

- `src/config/superAdmin.ts` defines the approved Super Admin email list.
- Google Auth temporary users are assigned `super_admin` in the UI-compatible model when the email matches.
- Profile persistence stores `SUPER_ADMIN` for matching emails and `USER` for all other users.
- The profile setup form does not allow users to choose or edit their role.

Security note:

- This is an MVP temporary client-side/profile-persistence rule.
- Before production hardening, Super Admin authority should move to Firebase custom claims or another secured admin identity mechanism.
- Firestore Security Rules must enforce Super Admin access server-side before admin features become write-capable in production.

## Phase 9 Onboarding And Match Planning

The public landing page now exposes only Google Login. Group joining happens after authentication and profile completion.

Onboarding flow:

1. Landing.
2. Google Login.
3. Profile Setup if `firstName`, `lastName`, or `phone` is missing.
4. Group Selection if the user has no active membership.
5. Home when both profile and membership exist.

Current group selection supports only the default Sigmabit group:

- `groupId`: `sigmabit`
- `name`: `סיגמאביט`
- `inviteCode`: `SIGMABIT2026`

Prediction locking and match data update design are documented separately:

- `docs/prediction-locking.md`
- `docs/match-data-updates.md`
- `docs/match-preview-spec.md`

No match, prediction, score, leaderboard, or external Sports Data API persistence is connected in this phase.

## Phase 10.3 Staging UX Flow

Group Hub flow:

1. Landing.
2. Google Login.
3. Profile Setup if required.
4. Groups Hub at `/groups` or `/select-group`.
5. Sigmabit Group Home at `/groups/sigmabit`.

Sigmabit group page:

- Shows the active group context before predictions, ranking, rules, or admin tools.
- The Sigmabit leaderboard is treated as group-internal information and is not shown on the public landing page.
- Group navigation currently points to predictions, leaderboard, rules, and admin tools.

Admin group access:

- Super Admin can access the Sigmabit group admin page.
- Group Admin access is scoped to the group context.
- Users without admin permissions should not see the admin navigation item.
- Current group admin actions are mock UI only until Firestore admin management is implemented.

Match preview placeholder:

- Clicking match info opens a local MVP preview with match details, kickoff time, venue, stage, and preparation prompts.
- Injuries, lineups, form, and head-to-head data remain placeholders until a trusted match data source is connected.
- The UI must not invent factual sports data.

Demo match data limitation:

- The current match list is a partial demo dataset, not the full World Cup schedule.
- Demo matches must not be labeled as final/finished unless real results are connected.
- The full schedule should be loaded after tournament data is approved or after a future Sports Data API integration.

## Phase 10.4 Group Experience Enhancements

Pending membership approval:

- A user joins Sigmabit by creating a membership request in `PENDING` status.
- Pending users remain on the Groups Hub waiting state and cannot access predictions, leaderboard, or group messages.
- Active access requires an admin to approve the membership and move it to `ACTIVE`.
- Current Firestore rules still need an update before a deployed client can persist `PENDING` memberships in staging.

Group messages page:

- Route: `/groups/sigmabit/messages`.
- Active group members can write and read group messages.
- MVP implementation uses `groupMessagesService.ts` with in-memory mock data.
- Future Firestore collection: `groupMessages/{messageId}` with `id`, `groupId`, `userId`, `authorName`, `message`, `createdAt`, and `status`.

Desktop layout strategy:

- Mobile remains bottom-navigation first.
- Above 900px, bottom navigation is hidden and a fixed group sidebar is shown.
- Group and match pages use wider grids so desktop users are not limited to a narrow mobile column.
- Match cards use a 2-column grid on desktop and 3 columns on wider screens.

Match countdown per card:

- Each match card shows "נסגר בעוד" based on `predictionDeadlineAt`, falling back to `kickoffAt`, then the existing mock `dateTime`.
- If no usable date exists, the UI shows "מועד נעילה יתעדכן".
- Countdown is UI-only in this phase; true enforcement must happen in Firestore Rules or Cloud Functions.

Admin approval flow:

- Admin UI shows `PENDING` and `ACTIVE` states.
- Admins can approve pending users, block/remove users, promote to `GROUP_ADMIN`, and demote to `USER` in mock UI.
- Group Admins cannot assign `SUPER_ADMIN`.
- The app prevents removing or demoting the last group admin in the mock UI.

## Phase 10.5 Staging Pending Membership Rules

- Staging rules now support self-created membership requests with `status = PENDING`.
- Users cannot create `ACTIVE` membership for themselves.
- Users cannot promote themselves to `GROUP_ADMIN` or `SUPER_ADMIN`.
- Admin approval is required before a user receives active access to predictions, leaderboard, and group messages.
- `SUPER_ADMIN` can update membership records; `GROUP_ADMIN` approval support is based on an active group admin membership document for the same group.

## Phase 10.7 Super Admin Admin-Route Bypass

- `SUPER_ADMIN` bypasses the group membership gate when accessing protected admin routes.
- Regular `USER` accounts still require an `ACTIVE` group membership before accessing group content.
- `PENDING` users cannot access predictions, leaderboard, messages, or admin routes.
- `GROUP_ADMIN` access still requires an active membership with `role = GROUP_ADMIN` for the group.

## Phase 15 Groups Hub, Footer, Disclaimer, Accessibility

- `/groups` is a general groups hub only. It shows available groups, the user's join status, and general social-play rules.
- Internal Sigmabit content such as predictions, leaderboard, messages, rules, and admin controls remains inside the Sigmabit group area.
- Desktop sidebar navigation is shown only in group/internal app routes, not in the groups hub.
- The app includes a global footer credit: `פותח על ידי אושר פרץ · 054-4232490`, plus a link to the disclaimer page.
- The disclaimer page states that the app is for social predictions only, with no money, no payment processing, no cash prizes, and no guarantee of reward or official data accuracy.
- The accessibility menu is global and stores user preferences in `localStorage`. It supports text size changes, high contrast, link highlighting, reduced motion, and reset.
