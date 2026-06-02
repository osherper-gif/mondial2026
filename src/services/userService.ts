import { doc, getDoc, setDoc } from 'firebase/firestore';
import { MOCK_USERS } from '../mock/data';
import { isSuperAdminEmail } from '../config/superAdmin';
import type { User, UserProfile, UserProfileRole } from '../domain/user';
import { firebaseDb } from './firebase';

const mapProfileRoleToUserRole = (role: UserProfileRole): User['role'] => {
  if (role === 'SUPER_ADMIN') return 'super_admin';
  if (role === 'GROUP_ADMIN') return 'group_admin';
  return 'user';
};

export const mapUserProfileToUser = (profile: UserProfile): User => {
  return {
    id: profile.uid,
    uid: profile.uid,
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone,
    email: profile.googleEmail,
    photoURL: profile.googlePhotoUrl || undefined,
    role: mapProfileRoleToUserRole(profile.role),
    groupId: 'sigmabit',
    score: 0,
    rank: 0,
    exactPredictions: 0,
    correctWinner: 0,
    rankChange: 0,
    approved: profile.status === 'ACTIVE',
  };
};

export const userService = {
  async listUsers(): Promise<User[]> {
    return [...MOCK_USERS];
  },

  async getUserById(userId: string): Promise<User | null> {
    return MOCK_USERS.find((user) => user.id === userId) ?? null;
  },

  async listUsersByGroup(groupId: string): Promise<User[]> {
    return MOCK_USERS.filter((user) => user.groupId === groupId);
  },

  async getUserProfile(uid: string): Promise<UserProfile | null> {
    if (!firebaseDb) {
      return null;
    }

    const snapshot = await getDoc(doc(firebaseDb, 'users', uid));
    return snapshot.exists() ? (snapshot.data() as UserProfile) : null;
  },

  async createOrUpdateUserProfile(profile: UserProfile): Promise<void> {
    const profileWithSystemRole: UserProfile = {
      ...profile,
      role: isSuperAdminEmail(profile.googleEmail) ? 'SUPER_ADMIN' : 'USER',
    };

    if (!firebaseDb) {
      return Promise.resolve();
    }

    await setDoc(doc(firebaseDb, 'users', profile.uid), profileWithSystemRole, { merge: true });
  },

  isProfileComplete(profile: Pick<UserProfile, 'firstName' | 'lastName' | 'phone'> | null): boolean {
    return Boolean(profile?.firstName.trim() && profile.lastName.trim() && profile.phone.trim());
  },
};
