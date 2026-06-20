import * as NavigationBar from 'expo-navigation-bar';
import { useEffect } from 'react';

import { useAppColorScheme } from './useAppColorScheme';

/**
 * Sets the Android system navigation bar's background color to `color`,
 * with a button style (icon color) that contrasts with it based on the
 * app's resolved light/dark color scheme (`useAppColorScheme` — the user's
 * theme preference, not necessarily the raw OS scheme; see
 * docs/adr/0018-theme-preference-override.md). Call per-screen so the nav
 * bar matches that screen's background — without this it would keep
 * whatever color a previous screen set, including in standalone EAS builds
 * where the OS doesn't reset it automatically.
 */
export function useNavigationBarColor(color: string) {
  const scheme = useAppColorScheme();

  useEffect(() => {
    NavigationBar.setBackgroundColorAsync(color);
    NavigationBar.setButtonStyleAsync(scheme === 'dark' ? 'light' : 'dark');
  }, [color, scheme]);
}
