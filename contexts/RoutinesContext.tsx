import { createContext, useContext, type ReactNode } from 'react';

import { useRoutines, type UseRoutinesResult } from '../hooks/useRoutines';

/**
 * Wraps `useRoutines()` in React context so every screen shares the same
 * routines state/instance instead of each calling the hook independently
 * (which would each load their own copy and fall out of sync). Mounted
 * once at the root in `app/_layout.tsx`.
 */
const RoutinesContext = createContext<UseRoutinesResult | null>(null);

/** Provides the single shared `useRoutines()` instance to the component tree below it. */
export function RoutinesProvider({ children }: { children: ReactNode }) {
  const routines = useRoutines();
  return <RoutinesContext.Provider value={routines}>{children}</RoutinesContext.Provider>;
}

/** Reads the shared routines state. Throws if called outside a `RoutinesProvider`. */
export function useRoutinesContext(): UseRoutinesResult {
  const context = useContext(RoutinesContext);
  if (!context) {
    throw new Error('useRoutinesContext must be used within a RoutinesProvider');
  }
  return context;
}
