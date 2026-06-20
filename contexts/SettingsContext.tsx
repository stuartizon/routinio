import { createContext, useContext, type ReactNode } from 'react';

import { useSettings, type UseSettingsResult } from '../hooks/useSettings';

/**
 * Wraps `useSettings()` in React context so every screen shares the same
 * settings state/instance instead of each calling the hook independently
 * (which would each load their own copy and fall out of sync). Mounted
 * once at the root in `app/_layout.tsx`, above `RoutinesProvider` since
 * `_layout.tsx` itself needs settings to resolve which theme to render.
 */
const SettingsContext = createContext<UseSettingsResult | null>(null);

/** Provides the single shared `useSettings()` instance to the component tree below it. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const settings = useSettings();
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

/** Reads the shared settings state. Throws if called outside a `SettingsProvider`. */
export function useSettingsContext(): UseSettingsResult {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettingsContext must be used within a SettingsProvider');
  }
  return context;
}
