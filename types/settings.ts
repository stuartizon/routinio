/**
 * App-wide user preferences, as opposed to routine/task data
 * (`types/routine.ts`). Persisted via `storage/settings.ts` and owned by
 * `useSettings()` — changing a field here is a data migration concern, not
 * just a type change.
 */

/**
 * `'default'` follows the OS light/dark setting; `'light'`/`'dark'`
 * override it. See `utils/resolveColorScheme.ts` for how this is resolved
 * to an actual scheme, and docs/adr/0018-theme-preference-override.md.
 */
export type ThemePreference = 'default' | 'light' | 'dark';

export interface Settings {
  theme: ThemePreference;
}
