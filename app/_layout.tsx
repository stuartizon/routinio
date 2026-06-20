import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';

import { RoutinesProvider, useRoutinesContext } from '../contexts/RoutinesContext';
import { SettingsProvider } from '../contexts/SettingsContext';
import { useAppColorScheme } from '../hooks/useAppColorScheme';
import { useNotificationSync } from '../hooks/useNotificationSync';
import { useNotificationTapRouting } from '../hooks/useNotificationTapRouting';
import { darkTheme, lightTheme } from '../theme';

/**
 * Renders everything that depends on the resolved theme: the `Stack`
 * (background color) and the status bar icon style — set explicitly from
 * `scheme` rather than `<StatusBar style="auto">`, since "auto" follows
 * the raw OS appearance and would desync from a `'light'`/`'dark'`
 * override (see docs/adr/0018-theme-preference-override.md). Split out so
 * `useRoutinesContext()`/`useNotificationSync()`/`useNotificationTapRouting()`
 * run inside `RoutinesProvider`, not above it.
 */
function ThemedApp({ theme, scheme }: { theme: MD3Theme; scheme: 'light' | 'dark' }) {
  const { routines, isLoading, resetNotificationModesToManual } = useRoutinesContext();
  useNotificationSync(routines, isLoading, resetNotificationModesToManual);
  useNotificationTapRouting();

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      />
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

/**
 * Picks the Paper theme from the resolved app color scheme
 * (`useAppColorScheme` — the user's theme preference, overriding the OS
 * setting if one is set) and mounts `RoutinesProvider`/`PaperProvider`.
 * Rendered inside `SettingsProvider` (see `RootLayout` below), since the
 * resolved scheme depends on settings.
 */
function AppContent() {
  const scheme = useAppColorScheme();
  const theme = scheme === 'dark' ? darkTheme : lightTheme;

  return (
    <GestureHandlerRootView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PaperProvider theme={theme}>
        <RoutinesProvider>
          <ThemedApp theme={theme} scheme={scheme} />
        </RoutinesProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Root layout: mounts `SettingsProvider` above everything else so the
 * resolved theme (`AppContent`) and every screen can read the user's
 * settings.
 */
export default function RootLayout() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
