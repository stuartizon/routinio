import { renderHook, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';

import { useNotificationTapRouting } from './useNotificationTapRouting';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

const mockPush = jest.fn();
const mockDismissAll = jest.fn();
const mockCanDismiss = jest.fn();
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockGetLastResponse = Notifications.getLastNotificationResponseAsync as jest.Mock;
const mockAddListener = Notifications.addNotificationResponseReceivedListener as jest.Mock;

function responseFor(routineId: string | undefined) {
  return {
    notification: { request: { content: { data: { routineId } } } },
  };
}

beforeEach(() => {
  mockUseRouter.mockReturnValue({
    push: mockPush,
    dismissAll: mockDismissAll,
    canDismiss: mockCanDismiss,
  } as unknown as ReturnType<typeof useRouter>);
  mockGetLastResponse.mockResolvedValue(null);
  mockAddListener.mockReturnValue({ remove: jest.fn() });
  mockCanDismiss.mockReturnValue(false);
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('useNotificationTapRouting', () => {
  it('navigates to the routine that launched the app from a cold start', async () => {
    mockGetLastResponse.mockResolvedValue(responseFor('morning'));

    renderHook(() => useNotificationTapRouting());

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/routine/morning'));
  });

  it('does not navigate on cold start when there is no last response', async () => {
    mockGetLastResponse.mockResolvedValue(null);

    renderHook(() => useNotificationTapRouting());

    await waitFor(() => expect(mockGetLastResponse).toHaveBeenCalledTimes(1));
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('navigates to the routine when a notification is tapped while running', async () => {
    let receivedHandler: ((response: unknown) => void) | undefined;
    mockAddListener.mockImplementation((handler: (response: unknown) => void) => {
      receivedHandler = handler;
      return { remove: jest.fn() };
    });

    renderHook(() => useNotificationTapRouting());

    await waitFor(() => expect(mockAddListener).toHaveBeenCalledTimes(1));
    receivedHandler?.(responseFor('evening'));

    expect(mockPush).toHaveBeenCalledWith('/routine/evening');
  });

  it('clears the screen stack before navigating, so back leads to home', async () => {
    mockCanDismiss.mockReturnValue(true);
    let receivedHandler: ((response: unknown) => void) | undefined;
    mockAddListener.mockImplementation((handler: (response: unknown) => void) => {
      receivedHandler = handler;
      return { remove: jest.fn() };
    });

    renderHook(() => useNotificationTapRouting());

    await waitFor(() => expect(mockAddListener).toHaveBeenCalledTimes(1));
    receivedHandler?.(responseFor('evening'));

    expect(mockDismissAll).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/routine/evening');
    expect(mockDismissAll.mock.invocationCallOrder[0]).toBeLessThan(
      mockPush.mock.invocationCallOrder[0],
    );
  });

  it('does not try to dismiss when there is nothing to dismiss', async () => {
    mockCanDismiss.mockReturnValue(false);
    mockGetLastResponse.mockResolvedValue(responseFor('morning'));

    renderHook(() => useNotificationTapRouting());

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/routine/morning'));
    expect(mockDismissAll).not.toHaveBeenCalled();
  });

  it('removes the listener on unmount', async () => {
    const remove = jest.fn();
    mockAddListener.mockReturnValue({ remove });

    const { unmount } = await renderHook(() => useNotificationTapRouting());
    await waitFor(() => expect(mockAddListener).toHaveBeenCalledTimes(1));
    await unmount();

    expect(remove).toHaveBeenCalledTimes(1);
  });
});
