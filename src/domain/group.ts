export type GroupStatus = 'ACTIVE' | 'PENDING' | 'BLOCKED';

export type GroupMembershipRole = 'GROUP_ADMIN' | 'USER';

export type GroupMembershipStatus = 'ACTIVE' | 'PENDING' | 'BLOCKED';

export interface Group {
  id: string;
  name: string;
  adminId: string;
  memberIds: string[];
}

export interface ManagedGroup {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  status: GroupStatus;
  createdAt: string;
  createdBy: string;
}

export interface GroupMembership {
  id: string;
  groupId: string;
  userId: string;
  role: GroupMembershipRole;
  status: GroupMembershipStatus;
  joinedAt: string;
  approvedBy?: string;
  userEmail?: string;
  userDisplayName?: string;
  userFirstName?: string;
  userLastName?: string;
}
