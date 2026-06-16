import { renderHook, waitFor } from '@testing-library/react-native';

import { useNotificationSync } from './useNotificationSync';
import {
  initNotificationsAsync,
  rescheduleAllNotificationsAsync,
} from '../notifications/routineNotifications';
import type { Routine } from '../types/routine';

jest.mock('../notifications/routineNotifications');

const mockInit = initNotificationsAsync as jest.MockedFunction<typeof initNotificationsAsync>;
const mockReschedule = rescheduleAllNotificationsAsync as jest.MockedFunction<
  typeof rescheduleAllNotificationsAsync
>;

const routine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  frequency: [1, 2, 3, 4, 5],
  notificationMode: 'notification',
  tasks: [],
};

beforeEach(() => {
  mockInit.mockResolvedValue(undefined);
  mockReschedule.mockResolvedValue(undefined);
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('useNotificationSync', () => {
  it('calls initNotificationsAsync and rescheduleAllNotificationsAsync on mount', async () => {
    await renderHook(() => useNotificationSync([routine]));

    await waitFor(() => {
      expect(mockInit).toHaveBeenCalledTimes(1);
      expect(mockReschedule).toHaveBeenCalledTimes(1);
      expect(mockReschedule).toHaveBeenCalledWith([routine]);
    });
  });

  it('calls rescheduleAllNotificationsAsync but not initNotificationsAsync on routines change', async () => {
    const { rerender } = await renderHook(
      ({ routines }: { routines: Routine[] }) => useNotificationSync(routines),
      { initialProps: { routines: [routine] } },
    );

    await waitFor(() => expect(mockInit).toHaveBeenCalledTimes(1));

    jest.clearAllMocks();
    mockReschedule.mockResolvedValue(undefined);

    rerender({ routines: [] });

    await waitFor(() => {
      expect(mockReschedule).toHaveBeenCalledTimes(1);
      expect(mockReschedule).toHaveBeenCalledWith([]);
      expect(mockInit).not.toHaveBeenCalled();
    });
  });
});
