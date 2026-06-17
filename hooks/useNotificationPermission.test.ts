import { renderHook, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';

import { useNotificationPermission } from './useNotificationPermission';

const mockGetPermissions = Notifications.getPermissionsAsync as jest.Mock;
const mockAddEventListener = AppState.addEventListener as jest.Mock;

beforeEach(() => {
  mockGetPermissions.mockResolvedValue({ granted: true });
  mockAddEventListener.mockReturnValue({ remove: jest.fn() });
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('useNotificationPermission', () => {
  it('returns true when permission is granted', async () => {
    mockGetPermissions.mockResolvedValue({ granted: true });

    const { result } = await renderHook(() => useNotificationPermission());

    await waitFor(() => expect(result.current).toBe(true));
  });

  it('returns false when permission is denied', async () => {
    mockGetPermissions.mockResolvedValue({ granted: false });

    const { result } = await renderHook(() => useNotificationPermission());

    await waitFor(() => expect(result.current).toBe(false));
  });
});
