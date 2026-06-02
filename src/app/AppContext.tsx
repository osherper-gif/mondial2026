import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../types';
import { authService } from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';
import { mapUserProfileToUser, userService } from '../services/userService';

interface AppContextValue {
  currentUser: User | null;
  isLoggedIn: boolean;
  authLoading: boolean;
  authError: string | null;
  login: () => Promise<boolean>;
  logout: () => Promise<void>;
  setCurrentUser: (u: User) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const hydrateAuthenticatedUser = async (user: User | null): Promise<void> => {
    if (!user) {
      setCurrentUser(null);
      setIsLoggedIn(false);
      return;
    }

    if (!isFirebaseConfigured) {
      setCurrentUser(user);
      setIsLoggedIn(true);
      return;
    }

    const uid = user.uid ?? user.id;
    const profile = await userService.getUserProfile(uid);

    if (profile && userService.isProfileComplete(profile)) {
      setCurrentUser(mapUserProfileToUser(profile));
      setIsLoggedIn(true);
      return;
    }

    setCurrentUser(user);
    setIsLoggedIn(true);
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
    } catch {
      setAuthError('Sign out failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <AppContext.Provider
      value={{ currentUser, isLoggedIn, authLoading, authError, login, logout, setCurrentUser }}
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
