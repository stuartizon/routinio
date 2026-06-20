import type { ColorSchemeName } from 'react-native';

import type { ThemePreference } from '../types/settings';

/**
 * Resolves the user's theme preference and the OS color scheme down to a
 * single light/dark scheme to render with. `'default'` follows
 * `systemScheme` (falling back to `'light'` if the OS hasn't reported one
 * yet); `'light'`/`'dark'` override it outright. The one source of truth
 * for "which scheme is active right now" — see `useAppColorScheme`, which
 * wraps this for component use, and docs/adr/0018-theme-preference-override.md.
 */
export function resolveColorScheme(preference: ThemePreference, systemScheme: ColorSchemeName): 'light' | 'dark' {
  if (preference === 'default') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return preference;
}
