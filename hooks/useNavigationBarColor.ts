import * as NavigationBar from 'expo-navigation-bar';
import { useEffect } from 'react';

/**
 * Sets the Android system navigation bar's background color (and a dark
 * button style, since the app's backgrounds are light) to `color`. Call
 * per-screen so the nav bar matches that screen's background — without
 * this it would keep whatever color a previous screen set, including in
 * standalone EAS builds where the OS doesn't reset it automatically.
 */
export function useNavigationBarColor(color: string) {
  useEffect(() => {
    NavigationBar.setBackgroundColorAsync(color);
    NavigationBar.setButtonStyleAsync('dark');
  }, [color]);
}
