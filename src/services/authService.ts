import { MOCK_CURRENT_USER } from '../mock/data';
import type { User } from '../domain/user';

export interface AuthSession {
  user: User;
  isAuthenticated: boolean;
}

export const authService = {
  async signInWithMockUser(): Promise<AuthSession> {
    return {
      user: MOCK_CURRENT_USER,
      isAuthenticated: true,
    };
  },

  async signOut(): Promise<void> {
    return Promise.resolve();
  },

  async getCurrentUser(): Promise<User | null> {
    return MOCK_CURRENT_USER;
  },
};
