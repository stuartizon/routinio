import { useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Notifications from 'expo-notifications';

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
