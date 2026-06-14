import { createContext, useContext, type ReactNode } from 'react';

import { useRoutines, type UseRoutinesResult } from '../hooks/useRoutines';

const RoutinesContext = createContext<UseRoutinesResult | null>(null);

export function RoutinesProvider({ children }: { children: ReactNode }) {
  const routines = useRoutines();
  return <RoutinesContext.Provider value={routines}>{children}</RoutinesContext.Provider>;
}

export function useRoutinesContext(): UseRoutinesResult {
  const context = useContext(RoutinesContext);
  if (!context) {
    throw new Error('useRoutinesContext must be used within a RoutinesProvider');
  }
  return context;
}
