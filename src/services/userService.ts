import { MOCK_USERS } from '../mock/data';
import type { User } from '../domain/user';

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
};
