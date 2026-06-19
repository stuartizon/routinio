import { useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Notifications from 'expo-notifications';

/**
 * Tracks current notification permission status, re-checking whenever the
 * app returns to the foreground (since permission can be changed in system
 * settings while the app is backgrounded). Used to drive UI like the
 * create/edit routine screens' notification mode selector.
 *
 * @returns `null` while the initial check is in flight, otherwise whether
 *   permission is currently granted.
 */
export function useNotificationPermission(): boolean | null {
  const [granted, setGranted] = useState<boolean | null>(null);
  const appState = useRef(AppState.currentState);

  async function checkPermission() {
    const { granted: g } = await Notifications.getPermissionsAsync();
    setGranted(g);
  }

  useEffect(() => {
    checkPermission();

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (appState.current !== 'active' && nextState === 'active') {
        checkPermission();
      }
      appState.current = nextState;
    });

    return () => subscription.remove();
  }, []);

  return granted;
}
