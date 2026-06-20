import * as Notifications from 'expo-notifications';

import { getRoutineDisplayName } from '../utils/routineDisplayName';
import type { Routine } from '../types/routine';

export const NOTIFICATION_CHANNEL_ID = 'routine-reminders';

export function notificationIdFor(routineId: string, dayIndex: number): string {
  return `routine-${routineId}-${dayIndex}`;
}

export async function cancelRoutineNotificationsAsync(routineId: string): Promise<void> {
  const prefix = `routine-${routineId}-`;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const toCancel = scheduled.filter(n => n.identifier.startsWith(prefix));
  await Promise.all(toCancel.map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

export async function scheduleRoutineNotificationsAsync(routine: Routine): Promise<void> {
  await cancelRoutineNotificationsAsync(routine.id);

  if (routine.notificationMode !== 'notification') return;
  if (routine.frequency.length === 0) return;

  const [hourStr, minuteStr] = routine.time.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);

  await Promise.all(
    routine.frequency.map(day =>
      Notifications.scheduleNotificationAsync({
        identifier: notificationIdFor(routine.id, day),
        content: {
          title: getRoutineDisplayName(routine),
          body: 'Start your routine now',
          data: { routineId: routine.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: day + 1,
          hour,
          minute,
          channelId: NOTIFICATION_CHANNEL_ID,
        },
      }),
    ),
  );
}

export async function rescheduleAllNotificationsAsync(routines: Routine[]): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Promise.all(routines.map(scheduleRoutineNotificationsAsync));
}

export async function initNotificationsAsync(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
    name: 'Routine reminders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}
