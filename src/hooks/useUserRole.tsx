import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type AppMode = 'builder' | 'funder';

interface UserRoleContextType {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  isBuilder: boolean;
  isFunder: boolean;
}

const UserRoleContext = createContext<UserRoleContextType | undefined>(undefined);

export function UserRoleProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AppMode>(() => {
    const saved = localStorage.getItem('enoh-app-mode');
    return (saved === 'funder' ? 'funder' : 'builder') as AppMode;
  });

  const setMode = (newMode: AppMode) => {
    setModeState(newMode);
    localStorage.setItem('enoh-app-mode', newMode);
  };

  return (
    <UserRoleContext.Provider value={{ mode, setMode, isBuilder: mode === 'builder', isFunder: mode === 'funder' }}>
      {children}
    </UserRoleContext.Provider>
  );
}

export function useUserRole() {
  const context = useContext(UserRoleContext);
  if (!context) throw new Error('useUserRole must be used within UserRoleProvider');
  return context;
}
