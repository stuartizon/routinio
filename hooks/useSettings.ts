import { useEffect, useState } from 'react';

import { loadSettings, saveSettings } from '../storage/settings';
import type { Settings, ThemePreference } from '../types/settings';

const DEFAULT_SETTINGS: Settings = { theme: 'default' };

export interface UseSettingsResult {
  settings: Settings;
  isLoading: boolean;
  setTheme: (theme: ThemePreference) => void;
}

/**
 * Owns app settings state and keeps it persisted. Loads settings from
 * AsyncStorage once on mount, defaulting to `DEFAULT_SETTINGS` if nothing
 * has ever been saved. Consumed via `SettingsContext`
 * (`contexts/SettingsContext.tsx`) rather than called directly in more than
 * one place in the tree.
 */
export function useSettings(): UseSettingsResult {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      const loaded = await loadSettings();

      if (isMounted) {
        setSettings(loaded ?? DEFAULT_SETTINGS);
        setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  function setTheme(theme: ThemePreference) {
    setSettings((current) => {
      const next = { ...current, theme };
      saveSettings(next);
      return next;
    });
  }

  return { settings, isLoading, setTheme };
}
