# Phase 7 - Firestore Security Rules (MVP Staging)

Status: MVP Staging Rules.

Phase 7 creates a real `firestore.rules` file for staging MVP use. The rules are not deployed by this phase.

Current protected collections:

- `users`
- `groups`
- `groupMemberships`

Collections intentionally not connected yet:

- `matches`
- `predictions`
- `scores`
- `leaderboard`
- `auditLogs`

Super Admin note: `SUPER_ADMIN` is assigned in MVP code/profile persistence for `osherper@gmail.com`, and staging rules also treat this Google Auth email as Super Admin. Future production rules should derive Super Admin authority from Firebase custom claims or another secured admin record, not UI state or client-written profile fields.

The application is for social predictions only: no money, no payment processing, no cash prizes, no wallets, no KYC, and no gambling-money regulatory workflow. PCI, payment, wallet, KYC, and financial-prize mechanisms are intentionally out of scope.

Legal disclaimer:

> האפליקציה מיועדת לניחושים חברתיים בלבד, ללא כסף, ללא סליקה, ללא פרסים כספיים וללא התחייבות לתמורה.

## Authentication

- Google Login only.
- Anonymous authentication is not allowed.
- Authorization must never rely on UI visibility alone.
- Every privileged service action must verify the authenticated user and role.
- Future Firestore Security Rules must enforce the same permission model server-side.

## Authorization

Roles:

- `SUPER_ADMIN`
- `GROUP_ADMIN`
- `USER`

Authorization principles:

- `SUPER_ADMIN` has full administrative access.
- `GROUP_ADMIN` can manage only groups where they have an active admin membership.
- `USER` has standard profile, group membership, and prediction access.
- Permission checks must exist in services now and in Firestore Security Rules later.

## Firestore Security Rules

The active staging MVP rules live in `firestore.rules`. They are scoped to profile persistence and the default Sigmabit group membership flow.

```js
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() {
      return request.auth != null;
    }

    function isSelf(userId) {
      return signedIn() && request.auth.uid == userId;
    }

    function isSuperAdmin() {
      return signedIn()
        && request.auth.token.email != null
        && lower(request.auth.token.email) == 'osherper@gmail.com';
    }

    // See firestore.rules for full helper functions.

    match /users/{userId} {
      allow read: if isSelf(userId) || isSuperAdmin();
      allow create: if isSelf(userId);
      allow update: if isSuperAdmin() || isSelf(userId);
      allow delete: if false;
    }

    match /groups/{groupId} {
      allow read: if signedIn();
      allow create, update: if isSuperAdmin();
      allow delete: if false;
    }

    match /groupMemberships/{membershipId} {
      allow read: if isSuperAdmin()
        || (signedIn() && resource.data.userId == request.auth.uid);
      allow create: if isSuperAdmin() || signedIn();
      allow update, delete: if isSuperAdmin();
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Collection Principles

### users

- A user can read and update only their own profile.
- `SUPER_ADMIN` can read user profiles for administration.
- Users cannot self-promote or change their own status.
- `SUPER_ADMIN` authority is currently based on Google Auth email `osherper@gmail.com`.
- Stored fields should be limited to `uid`, `email`, `displayName`, `firstName`, `lastName`, `phone`, `photoUrl`, `role`, and `status`.

### groups

- Users can read only groups they belong to.
- `GROUP_ADMIN` can manage only members of groups where they are an active admin.
- `SUPER_ADMIN` can manage all groups.

### groupMemberships

- Memberships define group access and group-admin authority.
- Users can read their own membership state.
- Users can create their own initial `sigmabit_{uid}` membership during profile setup with `role = USER` and `status = ACTIVE`.
- Only `SUPER_ADMIN` can update or delete membership documents.

### matches

- Authenticated users can read matches.
- Only `SUPER_ADMIN` can update match results, lock state, and scoring-relevant match fields.

### predictions

- Users can create or update predictions only for themselves.
- Users cannot create or update predictions after the match `lockedAt` deadline.
- Users cannot delete predictions in the MVP.

### scores

- Users can read scores.
- Users cannot edit scores.
- Only `SUPER_ADMIN` or trusted backend logic can create or update scoring records.

### auditLogs

- Regular users cannot read audit logs.
- Audit logs are append-only.
- No user should be able to edit or delete audit log records.

## Data Protection

Store only data needed for the MVP:

- `uid`
- `email`
- `displayName`
- `firstName`
- `lastName`
- `phone`
- `photoUrl`
- `role`
- `status`

Do not store:

- Government ID numbers.
- Payment methods.
- Passwords.
- Credit-card details.
- Wallet data.
- Any unnecessary sensitive personal information.

## Encryption

- Data in transit is protected by HTTPS.
- Firebase and Google Cloud encrypt data at rest by default.
- Manual encryption for phone numbers is not planned for the MVP because it would complicate search, admin workflows, and support. This can be revisited later if privacy requirements change.

## App Check

Future recommendation:

- Enable Firebase App Check to reduce unauthorized API usage.
- Enforce App Check once production Firebase services are introduced and tested.

## Audit Log Plan

Audit logs should be created for:

- Assigning an admin.
- Removing an admin.
- Changing a match result.
- Calculating or recalculating scores.
- Locking a match.
- Changing permissions.
- Removing a user from a group.

Suggested audit fields:

- `id`
- `actorUserId`
- `action`
- `targetType`
- `targetId`
- `groupId`
- `before`
- `after`
- `createdAt`

## Abuse Prevention

Future hardening:

- Add rate limiting through Cloud Functions if a backend is introduced.
- Prevent spam prediction submissions.
- Block users with `status = BLOCKED`.
- Validate prediction writes against match lock state.
- Monitor abnormal write patterns before opening the app broadly.

## Remaining Security Debt

- Rules have been authored locally but not deployed.
- Super Admin should move to Firebase custom claims or a secured admin record.
- Admin action audit logging is not implemented yet.
- App Check is not enabled yet.
- Backend-side rate limiting does not exist yet.

## MVP Limitations And Known Risks

- `SUPER_ADMIN` is based on Google Auth email in staging MVP rules.
- The default `groups/sigmabit` document must be created by `SUPER_ADMIN` if it does not already exist.
- Regular users can create only their own initial `sigmabit_{uid}` membership; they cannot update it afterward.
- User profile updates are client-side and protected by rules that prevent changing `role` and `status`.
- No rules are active for matches, predictions, scores, leaderboard, or audit logs because those persistence layers are not connected yet.
- TODO for Phase 10.4 follow-up: update active rules so users can create their own `groupMemberships/sigmabit_{uid}` document with `status = PENDING`, while only admins can approve it to `ACTIVE`.
- TODO for future messages persistence: add `groupMessages/{messageId}` rules so only active group members can read/create messages for their group, with moderation/admin update rules separated.

## Phase 10.5 Pending Membership Rules

- Self join creates `PENDING` membership only.
- A signed-in user can create only `groupMemberships/sigmabit_{uid}` for their own `request.auth.uid`.
- Self-created membership must use `groupId = sigmabit`, `role = USER`, and `status = PENDING`.
- Users cannot create `ACTIVE` membership for themselves.
- Users cannot create `GROUP_ADMIN` or `SUPER_ADMIN` authority for themselves.
- Admin approval is required to move membership from `PENDING` to `ACTIVE`.
- `SUPER_ADMIN` can update membership records.
- `GROUP_ADMIN` support is rule-based through the active group membership document, but future hardening should move admin authority to custom claims or a server-managed admin index.

## Future Custom Claims Migration

Before production hardening:

- Move `SUPER_ADMIN` authority to Firebase custom claims or a secured server-managed admin record.
- Add rules and tests for admin workflows.
- Add rules for matches, predictions, scores, leaderboard, and audit logs only when those collections are implemented.
