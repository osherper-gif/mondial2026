import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { MOCK_CURRENT_USER } from '../mock/data';
import { isSuperAdminEmail } from '../config/superAdmin';
import type { User, UserProfile } from '../domain/user';
import { firebaseAuth, googleProvider, isFirebaseConfigured } from './firebase';

export interface AuthSession {
  user: User;
  profile?: UserProfile;
  isAuthenticated: boolean;
  mode: 'firebase' | 'mock';
}

const createTemporaryUserProfile = (firebaseUser: FirebaseUser): UserProfile => {
  return {
    uid: firebaseUser.uid,
    googleEmail: firebaseUser.email ?? '',
    googleDisplayName: firebaseUser.displayName ?? '',
    googlePhotoUrl: firebaseUser.photoURL ?? '',
    firstName: '',
    lastName: '',
    phone: '',
    role: isSuperAdminEmail(firebaseUser.email) ? 'SUPER_ADMIN' : 'USER',
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
};

const mapFirebaseUserToAppUser = (firebaseUser: FirebaseUser): User => {
  return {
    id: firebaseUser.uid,
    uid: firebaseUser.uid,
    firstName: '',
    lastName: '',
    phone: '',
    email: firebaseUser.email ?? '',
    photoURL: firebaseUser.photoURL ?? undefined,
    role: isSuperAdminEmail(firebaseUser.email) ? 'super_admin' : 'user',
    groupId: '',
    score: 0,
    rank: 0,
    exactPredictions: 0,
    correctWinner: 0,
    rankChange: 0,
    approved: true,
  };
};

export const authService = {
  async signInWithMockUser(): Promise<AuthSession> {
    const mockUser = {
      ...MOCK_CURRENT_USER,
      role: isSuperAdminEmail(MOCK_CURRENT_USER.email) ? 'super_admin' : MOCK_CURRENT_USER.role,
    } satisfies User;

    return {
      user: mockUser,
      isAuthenticated: true,
      mode: 'mock',
    };
  },

  async signInWithGoogle(): Promise<AuthSession> {
    if (!isFirebaseConfigured || !firebaseAuth || !googleProvider) {
      return authService.signInWithMockUser();
    }

    const credential = await signInWithPopup(firebaseAuth, googleProvider);

    return {
      user: mapFirebaseUserToAppUser(credential.user),
      profile: createTemporaryUserProfile(credential.user),
      isAuthenticated: true,
      mode: 'firebase',
    };
  },

  async signOut(): Promise<void> {
    return Promise.resolve();
  },

  async signOutUser(): Promise<void> {
    if (!isFirebaseConfigured || !firebaseAuth) {
      return Promise.resolve();
    }

    return signOut(firebaseAuth);
  },

  subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
    if (!isFirebaseConfigured || !firebaseAuth) {
      callback(null);
      return () => undefined;
    }

    return onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      callback(firebaseUser ? mapFirebaseUserToAppUser(firebaseUser) : null);
    });
  },

  async getCurrentUser(): Promise<User | null> {
    if (isFirebaseConfigured) {
      return null;
    }

    return MOCK_CURRENT_USER;
  },
};
