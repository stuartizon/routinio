import * as Notifications from 'expo-notifications';

import {
  notificationIdFor,
  scheduleRoutineNotificationsAsync,
  cancelRoutineNotificationsAsync,
  rescheduleAllNotificationsAsync,
  initNotificationsAsync,
  NOTIFICATION_CHANNEL_ID,
} from './routineNotifications';
import type { Routine } from '../types/routine';

const mockGetAll = Notifications.getAllScheduledNotificationsAsync as jest.Mock;
const mockSchedule = Notifications.scheduleNotificationAsync as jest.Mock;
const mockCancel = Notifications.cancelScheduledNotificationAsync as jest.Mock;
const mockCancelAll = Notifications.cancelAllScheduledNotificationsAsync as jest.Mock;
const mockSetChannel = Notifications.setNotificationChannelAsync as jest.Mock;
const mockRequestPermissions = Notifications.requestPermissionsAsync as jest.Mock;

const routine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:30',
  frequency: [1, 3],
  notificationMode: 'notification',
  tasks: [],
};

beforeEach(() => {
  mockGetAll.mockResolvedValue([]);
  mockSchedule.mockResolvedValue('mock-id');
  mockCancel.mockResolvedValue(undefined);
  mockCancelAll.mockResolvedValue(undefined);
  mockSetChannel.mockResolvedValue(null);
  mockRequestPermissions.mockResolvedValue({ granted: true });
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('notificationIdFor', () => {
  it('returns a deterministic identifier for a routine and day pair', () => {
    expect(notificationIdFor('abc', 0)).toBe('routine-abc-0');
    expect(notificationIdFor('abc', 6)).toBe('routine-abc-6');
    expect(notificationIdFor('xyz', 3)).toBe('routine-xyz-3');
  });
});

describe('scheduleRoutineNotificationsAsync', () => {
  it('cancels existing notifications for this routine before scheduling', async () => {
    mockGetAll.mockResolvedValue([
      { identifier: 'routine-morning-1' },
      { identifier: 'routine-morning-5' },
      { identifier: 'routine-evening-0' },
    ]);

    await scheduleRoutineNotificationsAsync(routine);

    expect(mockCancel).toHaveBeenCalledWith('routine-morning-1');
    expect(mockCancel).toHaveBeenCalledWith('routine-morning-5');
    expect(mockCancel).not.toHaveBeenCalledWith('routine-evening-0');
  });

  it('schedules one notification per day in frequency with correct trigger', async () => {
    await scheduleRoutineNotificationsAsync(routine);

    expect(mockSchedule).toHaveBeenCalledTimes(2);
    expect(mockSchedule).toHaveBeenCalledWith({
      identifier: 'routine-morning-1',
      content: {
        title: 'Morning Routine',
        body: 'Start your routine now',
        data: { routineId: 'morning' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 2,
        hour: 7,
        minute: 30,
        channelId: NOTIFICATION_CHANNEL_ID,
      },
    });
    expect(mockSchedule).toHaveBeenCalledWith({
      identifier: 'routine-morning-3',
      content: {
        title: 'Morning Routine',
        body: 'Start your routine now',
        data: { routineId: 'morning' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 4,
        hour: 7,
        minute: 30,
        channelId: NOTIFICATION_CHANNEL_ID,
      },
    });
  });

  it('uses "(Untitled routine)" as the title when the routine name is blank', async () => {
    await scheduleRoutineNotificationsAsync({ ...routine, name: '   ' });

    expect(mockSchedule).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({ title: '(Untitled routine)' }),
      }),
    );
  });

  it('does not schedule anything when frequency is empty', async () => {
    await scheduleRoutineNotificationsAsync({ ...routine, frequency: [] });

    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('does not schedule anything when notificationMode is manual', async () => {
    await scheduleRoutineNotificationsAsync({ ...routine, notificationMode: 'manual' });

    expect(mockSchedule).not.toHaveBeenCalled();
  });

  it('cancels existing notifications even when notificationMode is manual', async () => {
    mockGetAll.mockResolvedValue([
      { identifier: 'routine-morning-1' },
      { identifier: 'routine-morning-3' },
    ]);

    await scheduleRoutineNotificationsAsync({ ...routine, notificationMode: 'manual' });

    expect(mockCancel).toHaveBeenCalledWith('routine-morning-1');
    expect(mockCancel).toHaveBeenCalledWith('routine-morning-3');
  });
});

describe('cancelRoutineNotificationsAsync', () => {
  it('cancels only notifications belonging to the specified routine', async () => {
    mockGetAll.mockResolvedValue([
      { identifier: 'routine-morning-1' },
      { identifier: 'routine-morning-3' },
      { identifier: 'routine-evening-0' },
    ]);

    await cancelRoutineNotificationsAsync('morning');

    expect(mockCancel).toHaveBeenCalledTimes(2);
    expect(mockCancel).toHaveBeenCalledWith('routine-morning-1');
    expect(mockCancel).toHaveBeenCalledWith('routine-morning-3');
    expect(mockCancel).not.toHaveBeenCalledWith('routine-evening-0');
  });

  it('does nothing when there are no scheduled notifications for the routine', async () => {
    mockGetAll.mockResolvedValue([{ identifier: 'routine-evening-0' }]);

    await cancelRoutineNotificationsAsync('morning');

    expect(mockCancel).not.toHaveBeenCalled();
  });
});

describe('rescheduleAllNotificationsAsync', () => {
  it('cancels all existing notifications then schedules for active routines', async () => {
    const routines: Routine[] = [
      routine,
      { ...routine, id: 'empty', name: 'Empty', frequency: [] },
    ];

    await rescheduleAllNotificationsAsync(routines);

    expect(mockCancelAll).toHaveBeenCalledTimes(1);
    expect(mockSchedule).toHaveBeenCalledTimes(2);
  });

  it('schedules nothing when all routines have empty frequency', async () => {
    await rescheduleAllNotificationsAsync([{ ...routine, frequency: [] }]);

    expect(mockCancelAll).toHaveBeenCalledTimes(1);
    expect(mockSchedule).not.toHaveBeenCalled();
  });
});

describe('initNotificationsAsync', () => {
  it('creates the Android notification channel with high importance and default sound', async () => {
    await initNotificationsAsync();

    expect(mockSetChannel).toHaveBeenCalledWith(
      NOTIFICATION_CHANNEL_ID,
      expect.objectContaining({
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
      }),
    );
  });

  it('requests notification permissions', async () => {
    await initNotificationsAsync();

    expect(mockRequestPermissions).toHaveBeenCalledTimes(1);
  });

  it('returns true when permission is granted', async () => {
    mockRequestPermissions.mockResolvedValue({ granted: true });

    const result = await initNotificationsAsync();

    expect(result).toBe(true);
  });

  it('returns false when permission is denied', async () => {
    mockRequestPermissions.mockResolvedValue({ granted: false });

    const result = await initNotificationsAsync();

    expect(result).toBe(false);
  });
});
