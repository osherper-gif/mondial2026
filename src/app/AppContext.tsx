import React, { createContext, useContext, useState } from 'react';
import type { User } from '../types';
import { MOCK_CURRENT_USER } from '../mock/data';

interface AppContextValue {
  currentUser: User | null;
  isLoggedIn: boolean;
  login: () => void;
  logout: () => void;
  setCurrentUser: (u: User) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const login  = () => { setIsLoggedIn(true); setCurrentUser(MOCK_CURRENT_USER); };
  const logout = () => { setIsLoggedIn(false); setCurrentUser(null); };

  return (
    <AppContext.Provider value={{ currentUser, isLoggedIn, login, logout, setCurrentUser }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};
