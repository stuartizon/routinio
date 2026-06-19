import { useEffect, useRef } from 'react';

import {
  initNotificationsAsync,
  rescheduleAllNotificationsAsync,
} from '../notifications/routineNotifications';
import type { Routine } from '../types/routine';

/**
 * Keeps scheduled local notifications in sync with `routines` and requests
 * notification permission once, on first mount. Mounted once near the root
 * (see `app/_layout.tsx`) alongside `useRoutines()`, not per-screen.
 *
 * @param routines - current routines; any change reschedules all of them.
 * @param isLoading - true while routines are still loading from storage;
 *   used to defer `onPermissionDenied` until routines have actually loaded
 *   (calling it earlier would race the initial render).
 * @param onPermissionDenied - called once if permission is denied, after
 *   loading has finished (immediately if it's already finished).
 */
export function useNotificationSync(
  routines: Routine[],
  isLoading: boolean,
  onPermissionDenied: () => void,
): void {
  const initializedRef = useRef(false);
  const pendingDenialRef = useRef(false);
  const isLoadingRef = useRef(isLoading);
  const onPermissionDeniedRef = useRef(onPermissionDenied);

  isLoadingRef.current = isLoading;
  onPermissionDeniedRef.current = onPermissionDenied;

  useEffect(() => {
    if (!isLoading && pendingDenialRef.current) {
      pendingDenialRef.current = false;
      onPermissionDeniedRef.current();
    }
  }, [isLoading]);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      initNotificationsAsync().then((granted) => {
        if (!granted) {
          if (!isLoadingRef.current) {
            onPermissionDeniedRef.current();
          } else {
            pendingDenialRef.current = true;
          }
        }
        return rescheduleAllNotificationsAsync(routines);
      });
    } else {
      rescheduleAllNotificationsAsync(routines);
    }
  }, [routines]);
}
