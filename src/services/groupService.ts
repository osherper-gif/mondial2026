import { MOCK_GROUP, MOCK_USERS } from '../mock/data';
import type { Group, GroupMembership } from '../domain/group';

const MOCK_MEMBERSHIPS: GroupMembership[] = MOCK_USERS.map((user) => ({
  id: `${MOCK_GROUP.id}-${user.id}`,
  groupId: MOCK_GROUP.id,
  userId: user.id,
  role: user.role === 'group_admin' || user.role === 'super_admin' ? 'GROUP_ADMIN' : 'USER',
  status: user.approved ? 'ACTIVE' : 'PENDING',
  joinedAt: '2026-01-01T00:00:00.000Z',
  approvedBy: user.approved ? MOCK_GROUP.adminId : undefined,
}));

export const groupService = {
  async listGroups(): Promise<Group[]> {
    return [{ ...MOCK_GROUP }];
  },

  async getGroupById(groupId: string): Promise<Group | null> {
    return MOCK_GROUP.id === groupId ? { ...MOCK_GROUP } : null;
  },

  async listMembershipsByUser(userId: string): Promise<GroupMembership[]> {
    return MOCK_MEMBERSHIPS.filter((membership) => membership.userId === userId);
  },

  async listMembershipsByGroup(groupId: string): Promise<GroupMembership[]> {
    return MOCK_MEMBERSHIPS.filter((membership) => membership.groupId === groupId);
  },
};
