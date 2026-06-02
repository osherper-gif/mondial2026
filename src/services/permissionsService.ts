import type { Group, GroupMembership } from '../domain/group';
import type { User } from '../domain/user';

export const canAccessSuperAdmin = (user: User | null): boolean => {
  return user?.role === 'super_admin';
};

export const canAccessGroupAdmin = (
  user: User | null,
  memberships: GroupMembership[] = [],
): boolean => {
  if (!user) return false;
  if (canAccessSuperAdmin(user)) return true;

  return memberships.some(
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

  return memberships.some(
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

  return memberships.some(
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
  isGroupMember,
};
