import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../types';
import { authService } from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';
import { groupService } from '../services/groupService';
import { mapUserProfileToUser, userService } from '../services/userService';
import type { GroupMembership } from '../domain/group';

interface AppContextValue {
  currentUser: User | null;
  isLoggedIn: boolean;
  authLoading: boolean;
  authError: string | null;
  memberships: GroupMembership[];
  hasGroupMembership: boolean;
  hasPendingGroupMembership: boolean;
  login: () => Promise<boolean>;
  logout: () => Promise<void>;
  setCurrentUser: (u: User) => void;
  refreshMemberships: () => Promise<GroupMembership[]>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [memberships, setMemberships] = useState<GroupMembership[]>([]);

  const refreshMembershipsForUser = async (user: User | null): Promise<GroupMembership[]> => {
    if (!user) {
      setMemberships([]);
      return [];
    }

    const uid = user.uid ?? user.id;

    if (!isFirebaseConfigured && user.groupId) {
      const mockMembership: GroupMembership = {
        id: `${user.groupId}_${uid}`,
        groupId: user.groupId,
        userId: uid,
        role: user.role === 'user' ? 'USER' : 'GROUP_ADMIN',
        status: user.approved ? 'ACTIVE' : 'PENDING',
        joinedAt: '2026-01-01T00:00:00.000Z',
        approvedBy: user.approved ? 'mock' : undefined,
      };
      setMemberships([mockMembership]);
      return [mockMembership];
    }

    const nextMemberships = await groupService.getUserMemberships(uid);
    setMemberships(nextMemberships);
    return nextMemberships;
  };

  const hydrateAuthenticatedUser = async (user: User | null): Promise<void> => {
    if (!user) {
      setCurrentUser(null);
      setIsLoggedIn(false);
      setMemberships([]);
      return;
    }

    if (!isFirebaseConfigured) {
      setCurrentUser(user);
      setIsLoggedIn(true);
      await refreshMembershipsForUser(user);
      return;
    }

    const uid = user.uid ?? user.id;
    const profile = await userService.getUserProfile(uid);

    if (profile && userService.isProfileComplete(profile)) {
      const profileUser = mapUserProfileToUser(profile);
      const nextMemberships = await refreshMembershipsForUser(profileUser);
      setCurrentUser({
        ...profileUser,
        groupId: nextMemberships.some((membership) => membership.status === 'ACTIVE')
          ? profileUser.groupId
          : '',
      });
      setIsLoggedIn(true);
      return;
    }

    setCurrentUser(user);
    setIsLoggedIn(true);
    setMemberships([]);
  };

  useEffect(() => {
    const unsubscribe = authService.subscribeToAuthChanges((user) => {
      void hydrateAuthenticatedUser(user)
        .catch(() => {
          setAuthError('Authentication profile loading failed.');
          setCurrentUser(user);
          setIsLoggedIn(Boolean(user));
        })
        .finally(() => {
          setAuthLoading(false);
        });
    });

    return unsubscribe;
  }, []);

  const login = async (): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const session = await authService.signInWithGoogle();
      await hydrateAuthenticatedUser(session.user);
      return true;
    } catch (error) {
      console.error('Authentication failed', error);
      setAuthError('Authentication failed. Please try again.');
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      await authService.signOutUser();
      setIsLoggedIn(false);
      setCurrentUser(null);
      setMemberships([]);
    } catch {
      setAuthError('Sign out failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const refreshMemberships = async () => refreshMembershipsForUser(currentUser);
  const hasGroupMembership = memberships.some((membership) => membership.status === 'ACTIVE');
  const hasPendingGroupMembership = memberships.some((membership) => membership.status === 'PENDING');

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isLoggedIn,
        authLoading,
        authError,
        memberships,
        hasGroupMembership,
        hasPendingGroupMembership,
        login,
        logout,
        setCurrentUser,
        refreshMemberships,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};
