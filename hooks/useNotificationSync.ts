import { useEffect, useRef } from 'react';

import {
  initNotificationsAsync,
  rescheduleAllNotificationsAsync,
} from '../notifications/routineNotifications';
import type { Routine } from '../types/routine';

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
