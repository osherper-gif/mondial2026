import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { MOCK_GROUP, MOCK_USERS } from '../mock/data';
import type { Group, GroupMembership, ManagedGroup } from '../domain/group';
import type { UserProfile } from '../domain/user';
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

const toPersistedMembership = (membership: GroupMembership): GroupMembership => {
  const persisted: GroupMembership = {
    id: membership.id,
    groupId: membership.groupId,
    userId: membership.userId,
    role: membership.role,
    status: membership.status,
    joinedAt: membership.joinedAt,
  };

  if (membership.approvedBy !== undefined) {
    persisted.approvedBy = membership.approvedBy;
  }

  return persisted;
};

const enrichMembershipsWithProfiles = async (memberships: GroupMembership[]): Promise<GroupMembership[]> => {
  if (!firebaseDb || memberships.length === 0) {
    return memberships;
  }

  const db = firebaseDb;
  return Promise.all(memberships.map(async (membership) => {
    try {
      const profileSnapshot = await getDoc(doc(db, 'users', membership.userId));
      if (!profileSnapshot.exists()) {
        return membership;
      }

      const profile = profileSnapshot.data() as UserProfile;
      return {
        ...membership,
        userEmail: profile.googleEmail,
        userDisplayName: profile.googleDisplayName,
        userFirstName: profile.firstName,
        userLastName: profile.lastName,
      };
    } catch {
      return membership;
    }
  }));
};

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
      const memberships = snapshot.docs.map((membershipDoc) => membershipDoc.data() as GroupMembership);
      return sortMemberships(await enrichMembershipsWithProfiles(memberships));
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

    await setDoc(doc(firebaseDb, 'groupMemberships', membership.id), toPersistedMembership(membership), { merge: true });
  },

  async updateMembership(membership: GroupMembership): Promise<void> {
    if (!firebaseDb) {
      const index = MOCK_MEMBERSHIPS.findIndex((item) => item.id === membership.id);
      if (index >= 0) {
        MOCK_MEMBERSHIPS[index] = toPersistedMembership(membership);
      }
      return;
    }

    await updateDoc(doc(firebaseDb, 'groupMemberships', membership.id), { ...toPersistedMembership(membership) });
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
