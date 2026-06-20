import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Settings } from '../types/settings';

/**
 * Thin AsyncStorage read/write layer for app settings — the only place in
 * the app that touches the `@routinio/settings` storage key directly. Kept
 * separate from `useSettings()` so it can be mocked in component/hook
 * tests instead of hitting real AsyncStorage.
 */

const SETTINGS_KEY = '@routinio/settings';

/** Returns the persisted settings, or `null` if nothing has ever been saved. */
export async function loadSettings(): Promise<Settings | null> {
  const json = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!json) return null;
  return JSON.parse(json) as Settings;
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
