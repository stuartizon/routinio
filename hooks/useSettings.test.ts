import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useSettings } from './useSettings';
import { loadSettings, saveSettings } from '../storage/settings';

jest.mock('../storage/settings');

const mockLoadSettings = loadSettings as jest.MockedFunction<typeof loadSettings>;
const mockSaveSettings = saveSettings as jest.MockedFunction<typeof saveSettings>;

describe('useSettings', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('defaults to theme "default" when nothing is persisted', async () => {
    mockLoadSettings.mockResolvedValue(null);

    const { result } = await renderHook(() => useSettings());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.settings).toEqual({ theme: 'default' });
  });

  it('loads persisted settings', async () => {
    mockLoadSettings.mockResolvedValue({ theme: 'dark' });

    const { result } = await renderHook(() => useSettings());

    await waitFor(() => expect(result.current.settings).toEqual({ theme: 'dark' }));
  });

  it('setTheme updates state and persists', async () => {
    mockLoadSettings.mockResolvedValue({ theme: 'default' });

    const { result } = await renderHook(() => useSettings());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      result.current.setTheme('light');
    });

    await waitFor(() => expect(result.current.settings).toEqual({ theme: 'light' }));
    expect(mockSaveSettings).toHaveBeenCalledWith({ theme: 'light' });
  });
});
