import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { MOCK_GROUP, MOCK_USERS } from '../mock/data';
import type { Group, GroupMembership, ManagedGroup } from '../domain/group';
import { firebaseDb } from './firebase';

export const DEFAULT_SIGMABIT_GROUP: ManagedGroup = {
  id: 'sigmabit',
  name: 'סיגמאביט',
  description: 'קבוצת ניחושי מונדיאל 2026 של סיגמאביט',
  inviteCode: 'SIGMABIT2026',
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00.000Z',
  createdBy: 'system',
};

const MOCK_MEMBERSHIPS: GroupMembership[] = MOCK_USERS.map((user) => ({
  id: `${MOCK_GROUP.id}-${user.id}`,
  groupId: MOCK_GROUP.id,
  userId: user.id,
  role: user.role === 'group_admin' || user.role === 'super_admin' ? 'GROUP_ADMIN' : 'USER',
  status: user.approved ? 'ACTIVE' : 'PENDING',
  joinedAt: '2026-01-01T00:00:00.000Z',
  approvedBy: user.approved ? MOCK_GROUP.adminId : undefined,
}));

const sortMemberships = (memberships: GroupMembership[]) => (
  [...memberships].sort((a, b) => {
    const statusOrder = { PENDING: 0, ACTIVE: 1, BLOCKED: 2 } as const;
    const statusDiff = statusOrder[a.status] - statusOrder[b.status];
    if (statusDiff !== 0) return statusDiff;
    return new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime();
  })
);

export const groupService = {
  async listGroups(): Promise<Group[]> {
    return [{ ...MOCK_GROUP }];
  },

  async getGroupById(groupId: string): Promise<Group | null> {
    return MOCK_GROUP.id === groupId ? { ...MOCK_GROUP } : null;
  },

  async listMembershipsByUser(userId: string): Promise<GroupMembership[]> {
    return sortMemberships(MOCK_MEMBERSHIPS.filter((membership) => membership.userId === userId));
  },

  async listMembershipsByGroup(groupId: string): Promise<GroupMembership[]> {
    if (firebaseDb) {
      const membershipsQuery = query(
        collection(firebaseDb, 'groupMemberships'),
        where('groupId', '==', groupId),
      );
      const snapshot = await getDocs(membershipsQuery);
      return sortMemberships(snapshot.docs.map((membershipDoc) => membershipDoc.data() as GroupMembership));
    }

    return sortMemberships(MOCK_MEMBERSHIPS.filter((membership) => membership.groupId === groupId));
  },

  async ensureDefaultSigmabitGroup(): Promise<ManagedGroup> {
    if (!firebaseDb) {
      return DEFAULT_SIGMABIT_GROUP;
    }

    const groupRef = doc(firebaseDb, 'groups', DEFAULT_SIGMABIT_GROUP.id);
    const snapshot = await getDoc(groupRef);

    if (!snapshot.exists()) {
      await setDoc(groupRef, DEFAULT_SIGMABIT_GROUP);
      return DEFAULT_SIGMABIT_GROUP;
    }

    return snapshot.data() as ManagedGroup;
  },

  async createOrUpdateMembership(membership: GroupMembership): Promise<void> {
    if (!firebaseDb) {
      return Promise.resolve();
    }

    await setDoc(doc(firebaseDb, 'groupMemberships', membership.id), membership, { merge: true });
  },

  async updateMembership(membership: GroupMembership): Promise<void> {
    if (!firebaseDb) {
      const index = MOCK_MEMBERSHIPS.findIndex((item) => item.id === membership.id);
      if (index >= 0) {
        MOCK_MEMBERSHIPS[index] = membership;
      }
      return;
    }

    await updateDoc(doc(firebaseDb, 'groupMemberships', membership.id), { ...membership });
  },

  async getUserMemberships(uid: string): Promise<GroupMembership[]> {
    if (!firebaseDb) {
      return sortMemberships(MOCK_MEMBERSHIPS.filter((membership) => membership.userId === uid));
    }

    const membershipsQuery = query(
      collection(firebaseDb, 'groupMemberships'),
      where('userId', '==', uid),
    );
    const snapshot = await getDocs(membershipsQuery);
    return sortMemberships(snapshot.docs.map((membershipDoc) => membershipDoc.data() as GroupMembership));
  },
};
