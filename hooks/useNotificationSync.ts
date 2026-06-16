import { useEffect, useRef } from 'react';

import {
  initNotificationsAsync,
  rescheduleAllNotificationsAsync,
} from '../notifications/routineNotifications';
import type { Routine } from '../types/routine';

export function useNotificationSync(routines: Routine[]): void {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      initNotificationsAsync().then(() => rescheduleAllNotificationsAsync(routines));
    } else {
      rescheduleAllNotificationsAsync(routines);
    }
  }, [routines]);
}
