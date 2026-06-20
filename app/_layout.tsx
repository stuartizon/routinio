import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';

import { RoutinesProvider, useRoutinesContext } from '../contexts/RoutinesContext';
import { useNotificationSync } from '../hooks/useNotificationSync';
import { useNotificationTapRouting } from '../hooks/useNotificationTapRouting';
import { theme } from '../theme';

/**
 * Root layout: wraps every screen in `GestureHandlerRootView` (required by
 * `react-native-gesture-handler`/drag-to-reorder) and `PaperProvider`, and
 * mounts `RoutinesProvider` so all screens share one routines instance.
 * Split into `AppContent` so `useRoutinesContext()`/`useNotificationSync()`/
 * `useNotificationTapRouting()` run inside the provider they depend on, not
 * above it.
 */
function AppContent() {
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
      <StatusBar style="dark" />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <PaperProvider theme={theme}>
        <RoutinesProvider>
          <AppContent />
        </RoutinesProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
});
