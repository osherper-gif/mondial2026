import type { Group, GroupMembership } from '../domain/group';
import type { User, UserProfileRole } from '../domain/user';

type LegacyRole = 'admin' | 'super_admin' | 'group_admin' | 'user';

export const normalizeRole = (role: User['role'] | UserProfileRole | LegacyRole): UserProfileRole => {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'super_admin':
      return 'SUPER_ADMIN';
    case 'GROUP_ADMIN':
    case 'group_admin':
    case 'admin':
      return 'GROUP_ADMIN';
    case 'USER':
    case 'user':
    default:
      return 'USER';
  }
};

export const groupIdToMockMembership = (user: User): GroupMembership | null => {
  if (!user.groupId) return null;

  return {
    id: `${user.groupId}-${user.id}`,
    groupId: user.groupId,
    userId: user.id,
    role: normalizeRole(user.role) === 'USER' ? 'USER' : 'GROUP_ADMIN',
    status: user.approved ? 'ACTIVE' : 'PENDING',
    joinedAt: '2026-01-01T00:00:00.000Z',
    approvedBy: user.approved ? user.id : undefined,
  };
};

export const canAccessSuperAdmin = (user: User | null): boolean => {
  return user ? normalizeRole(user.role) === 'SUPER_ADMIN' : false;
};

export const canAccessGroupAdmin = (
  user: User | null,
  memberships: GroupMembership[] = [],
): boolean => {
  if (!user) return false;
  if (canAccessSuperAdmin(user)) return true;

  const compatibleMemberships = [groupIdToMockMembership(user), ...memberships].filter(
    (membership): membership is GroupMembership => Boolean(membership),
  );

  return compatibleMemberships.some(
    (membership) =>
      membership.userId === user.id &&
      membership.role === 'GROUP_ADMIN' &&
      membership.status === 'ACTIVE',
  );
};

export const canManageGroup = (
  user: User | null,
  group: Group,
  memberships: GroupMembership[] = [],
): boolean => {
  if (!user) return false;
  if (canAccessSuperAdmin(user)) return true;

  const compatibleMemberships = [groupIdToMockMembership(user), ...memberships].filter(
    (membership): membership is GroupMembership => Boolean(membership),
  );

  return compatibleMemberships.some(
    (membership) =>
      membership.userId === user.id &&
      membership.groupId === group.id &&
      membership.role === 'GROUP_ADMIN' &&
      membership.status === 'ACTIVE',
  );
};

export const isGroupMember = (
  user: User | null,
  group: Group,
  memberships: GroupMembership[] = [],
): boolean => {
  if (!user) return false;
  if (canAccessSuperAdmin(user)) return true;

  const compatibleMemberships = [groupIdToMockMembership(user), ...memberships].filter(
    (membership): membership is GroupMembership => Boolean(membership),
  );

  return compatibleMemberships.some(
    (membership) =>
      membership.userId === user.id &&
      membership.groupId === group.id &&
      membership.status === 'ACTIVE',
  );
};

export const permissionsService = {
  canAccessSuperAdmin,
  canAccessGroupAdmin,
  canManageGroup,
  groupIdToMockMembership,
  isGroupMember,
  normalizeRole,
};
