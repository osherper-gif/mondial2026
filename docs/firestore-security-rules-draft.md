# Phase 5.5 - Security & Hardening Plan

This document is a planning draft only. These are not active rules, and no deployment should be performed from this phase.

Phase 6 connects Firestore for user profile and basic group membership persistence only. The rules below remain a draft and have not been written to an active `firestore.rules` file or deployed.

Super Admin note: `SUPER_ADMIN` is assigned in MVP code/profile persistence for `osherper@gmail.com`. Future production rules should derive Super Admin authority from Firebase custom claims or another secured admin record, not UI state. These rules are still not active.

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

## Firestore Security Rules Draft

This is pseudo-rule design for a future `firestore.rules` file. Collection names are provisional and may change during the Firestore data-model phase.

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

    function userDoc() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid));
    }

    function role() {
      return signedIn() && userDoc().exists() ? userDoc().data.role : null;
    }

    function isSuperAdmin() {
      return signedIn() && role() == 'SUPER_ADMIN';
    }

    function activeMembership(groupId) {
      return get(/databases/$(database)/documents/groupMemberships/$(groupId + '_' + request.auth.uid));
    }

    function isGroupMember(groupId) {
      return signedIn()
        && activeMembership(groupId).exists()
        && activeMembership(groupId).data.status == 'ACTIVE';
    }

    function isGroupAdmin(groupId) {
      return isGroupMember(groupId)
        && activeMembership(groupId).data.role == 'GROUP_ADMIN';
    }

    function matchDoc(matchId) {
      return get(/databases/$(database)/documents/matches/$(matchId));
    }

    function predictionOpen(matchId) {
      return matchDoc(matchId).exists()
        && request.time < matchDoc(matchId).data.lockedAt;
    }

    match /users/{userId} {
      allow read: if isSelf(userId) || isSuperAdmin();
      allow create: if isSelf(userId)
        && request.resource.data.uid == request.auth.uid
        && request.resource.data.role == 'USER'
        && request.resource.data.status == 'ACTIVE';
      allow update: if isSelf(userId)
        && !('role' in request.resource.data.diff(resource.data).changedKeys())
        && !('status' in request.resource.data.diff(resource.data).changedKeys());
      allow delete: if false;
    }

    match /groups/{groupId} {
      allow read: if isSuperAdmin() || isGroupMember(groupId);
      allow create, update: if isSuperAdmin();
      allow delete: if false;
    }

    match /groupMemberships/{membershipId} {
      allow read: if isSuperAdmin()
        || resource.data.userId == request.auth.uid
        || isGroupAdmin(resource.data.groupId);
      allow create, update: if isSuperAdmin()
        || isGroupAdmin(request.resource.data.groupId);
      allow delete: if isSuperAdmin()
        || isGroupAdmin(resource.data.groupId);
    }

    match /matches/{matchId} {
      allow read: if signedIn();
      allow create, update: if isSuperAdmin();
      allow delete: if false;
    }

    match /predictions/{predictionId} {
      allow read: if signedIn()
        && (resource.data.userId == request.auth.uid || isSuperAdmin());
      allow create: if signedIn()
        && request.resource.data.userId == request.auth.uid
        && predictionOpen(request.resource.data.matchId);
      allow update: if signedIn()
        && resource.data.userId == request.auth.uid
        && request.resource.data.userId == request.auth.uid
        && resource.data.matchId == request.resource.data.matchId
        && predictionOpen(resource.data.matchId);
      allow delete: if false;
    }

    match /scores/{scoreId} {
      allow read: if signedIn();
      allow create, update, delete: if isSuperAdmin();
    }

    match /auditLogs/{auditLogId} {
      allow read: if isSuperAdmin();
      allow create: if isSuperAdmin();
      allow update, delete: if false;
    }
  }
}
```

## Collection Principles

### users

- A user can read and update only their own profile.
- `SUPER_ADMIN` can read user profiles for administration.
- Users cannot self-promote or change their own status.
- Stored fields should be limited to `uid`, `email`, `displayName`, `firstName`, `lastName`, `phone`, `photoUrl`, `role`, and `status`.

### groups

- Users can read only groups they belong to.
- `GROUP_ADMIN` can manage only members of groups where they are an active admin.
- `SUPER_ADMIN` can manage all groups.

### groupMemberships

- Memberships define group access and group-admin authority.
- `GROUP_ADMIN` management must be scoped to their own groups.
- Users can read their own membership state.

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

- Firestore is not connected yet.
- Firestore Security Rules are not active yet.
- Profile persistence is not implemented yet.
- Admin action audit logging is not implemented yet.
- App Check is not enabled yet.
- Backend-side rate limiting does not exist yet.
