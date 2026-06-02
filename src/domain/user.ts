export type UserRole = 'user' | 'group_admin' | 'super_admin';

export type UserProfileRole = 'SUPER_ADMIN' | 'GROUP_ADMIN' | 'USER';

export type UserStatus = 'ACTIVE' | 'PENDING' | 'BLOCKED';

export interface User {
  id: string;
  uid?: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  groupId: string;
  score: number;
  rank: number;
  exactPredictions: number;
  correctWinner: number;
  rankChange: number;
  approved: boolean;
}

export interface UserProfile {
  uid: string;
  googleEmail: string;
  googleDisplayName: string;
  googlePhotoUrl: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserProfileRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
  termsAcceptedAt?: string;
}
