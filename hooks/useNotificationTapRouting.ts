import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';

/**
 * Navigates to the routine a notification was for when the user taps it —
 * both when the app is launched fresh by the tap (cold start) and when the
 * app is already running in the foreground/background. Mounted once near
 * the root (see `app/_layout.tsx`), not per-screen.
 *
 * Clears any screens already on the stack first (e.g. a different routine
 * left open before the app was backgrounded), so the routine screen lands
 * directly on top of home and going back returns there rather than to
 * whatever was open before the tap.
 */
export function useNotificationTapRouting(): void {
  const router = useRouter();

  useEffect(() => {
    function routeToRoutine(response: Notifications.NotificationResponse) {
      const { routineId } = response.notification.request.content.data as {
        routineId?: string;
      };
      if (routineId) {
        if (router.canDismiss()) {
          router.dismissAll();
        }
        router.push(`/routine/${routineId}`);
      }
    }

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) routeToRoutine(response);
    });

    const subscription = Notifications.addNotificationResponseReceivedListener(routeToRoutine);
    return () => subscription.remove();
  }, [router]);
}
