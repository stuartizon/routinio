import { useColorScheme } from 'react-native';

import { useSettingsContext } from '../contexts/SettingsContext';
import { resolveColorScheme } from '../utils/resolveColorScheme';

/**
 * The single source of truth for "which color scheme is active right
 * now," combining the OS scheme with the user's theme preference
 * (`SettingsContext`). Use this instead of React Native's own
 * `useColorScheme()` anywhere the resolved scheme matters (e.g. picking a
 * Paper theme, deciding nav-bar icon contrast) — reading the raw system
 * scheme directly would desync from a `'light'`/`'dark'` override. See
 * docs/adr/0018-theme-preference-override.md.
 */
export function useAppColorScheme(): 'light' | 'dark' {
  const systemScheme = useColorScheme();
  const { settings } = useSettingsContext();
  return resolveColorScheme(settings.theme, systemScheme);
}
