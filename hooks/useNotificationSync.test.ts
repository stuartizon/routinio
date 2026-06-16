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
  mockInit.mockResolvedValue(true);
  mockReschedule.mockResolvedValue(undefined);
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('useNotificationSync', () => {
  it('calls initNotificationsAsync and rescheduleAllNotificationsAsync on mount', async () => {
    await renderHook(() => useNotificationSync([routine], false, jest.fn()));

    await waitFor(() => {
      expect(mockInit).toHaveBeenCalledTimes(1);
      expect(mockReschedule).toHaveBeenCalledTimes(1);
      expect(mockReschedule).toHaveBeenCalledWith([routine]);
    });
  });

  it('calls rescheduleAllNotificationsAsync but not initNotificationsAsync on routines change', async () => {
    const onPermissionDenied = jest.fn();
    const { rerender } = await renderHook(
      ({ routines }: { routines: Routine[] }) =>
        useNotificationSync(routines, false, onPermissionDenied),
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

  it('calls onPermissionDenied when permission is denied and routines are already loaded', async () => {
    mockInit.mockResolvedValue(false);
    const onPermissionDenied = jest.fn();

    await renderHook(() => useNotificationSync([routine], false, onPermissionDenied));

    await waitFor(() => expect(onPermissionDenied).toHaveBeenCalledTimes(1));
  });

  it('defers onPermissionDenied until isLoading becomes false', async () => {
    mockInit.mockResolvedValue(false);
    const onPermissionDenied = jest.fn();

    const { rerender } = await renderHook(
      ({ isLoading }: { isLoading: boolean }) =>
        useNotificationSync([routine], isLoading, onPermissionDenied),
      { initialProps: { isLoading: true } },
    );

    await waitFor(() => expect(mockInit).toHaveBeenCalledTimes(1));
    expect(onPermissionDenied).not.toHaveBeenCalled();

    rerender({ isLoading: false });

    await waitFor(() => expect(onPermissionDenied).toHaveBeenCalledTimes(1));
  });

  it('does not call onPermissionDenied when permission is granted', async () => {
    mockInit.mockResolvedValue(true);
    const onPermissionDenied = jest.fn();

    await renderHook(() => useNotificationSync([routine], false, onPermissionDenied));

    await waitFor(() => expect(mockReschedule).toHaveBeenCalledTimes(1));
    expect(onPermissionDenied).not.toHaveBeenCalled();
  });
});
