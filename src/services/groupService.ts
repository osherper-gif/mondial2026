import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { MOCK_GROUP, MOCK_USERS } from '../mock/data';
import type { GroupMembership, ManagedGroup } from '../domain/group';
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

export const GNIVEI_HADAAT_GROUP: ManagedGroup = {
  id: 'gnivei-hadaat',
  name: 'גנבי הדעת',
  description: 'קבוצת ניחושי מונדיאל 2026 של גנבי הדעת',
  inviteCode: 'GNIVEI2026',
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00.000Z',
  createdBy: 'system',
};

export const AVAILABLE_GROUPS = [
  DEFAULT_SIGMABIT_GROUP,
  GNIVEI_HADAAT_GROUP,
] as const;

export const getAvailableGroupById = (groupId: string): ManagedGroup | undefined => (
  AVAILABLE_GROUPS.find((group) => group.id === groupId)
);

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
  async listGroups(): Promise<ManagedGroup[]> {
    if (!firebaseDb) {
      return AVAILABLE_GROUPS.map((group) => ({ ...group }));
    }

    const snapshot = await getDocs(collection(firebaseDb, 'groups'));
    const persistedGroups = snapshot.docs.map((groupDoc) => groupDoc.data() as ManagedGroup);
    const byId = new Map(persistedGroups.map((group) => [group.id, group]));
    AVAILABLE_GROUPS.forEach((group) => {
      if (!byId.has(group.id)) {
        byId.set(group.id, group);
      }
    });

    return [...byId.values()].filter((group) => group.status === 'ACTIVE');
  },

  async getGroupById(groupId: string): Promise<ManagedGroup | null> {
    if (!firebaseDb) {
      return getAvailableGroupById(groupId) ?? null;
    }

    const snapshot = await getDoc(doc(firebaseDb, 'groups', groupId));
    return snapshot.exists()
      ? snapshot.data() as ManagedGroup
      : getAvailableGroupById(groupId) ?? null;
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
    return this.ensureGroup(DEFAULT_SIGMABIT_GROUP);
  },

  async ensureGroup(group: ManagedGroup): Promise<ManagedGroup> {
    if (!firebaseDb) {
      return group;
    }

    const groupRef = doc(firebaseDb, 'groups', group.id);
    const snapshot = await getDoc(groupRef);

    if (!snapshot.exists()) {
      await setDoc(groupRef, group);
      return group;
    }

    return snapshot.data() as ManagedGroup;
  },

  async ensureAvailableGroups(): Promise<ManagedGroup[]> {
    return Promise.all(AVAILABLE_GROUPS.map((group) => this.ensureGroup(group)));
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
