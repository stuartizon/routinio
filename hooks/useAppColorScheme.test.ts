import { renderHook } from '@testing-library/react-native';
import { useColorScheme } from 'react-native';

import { useAppColorScheme } from './useAppColorScheme';
import { useSettingsContext } from '../contexts/SettingsContext';
import type { UseSettingsResult } from './useSettings';

jest.mock('../contexts/SettingsContext');

const mockUseSettingsContext = useSettingsContext as jest.MockedFunction<typeof useSettingsContext>;

function mockSettings(theme: UseSettingsResult['settings']['theme']) {
  mockUseSettingsContext.mockReturnValue({
    settings: { theme },
    isLoading: false,
    setTheme: jest.fn(),
  });
}

describe('useAppColorScheme', () => {
  afterEach(() => jest.clearAllMocks());

  it('follows the system scheme when the preference is default', async () => {
    mockSettings('default');
    (useColorScheme as jest.Mock).mockReturnValue('dark');

    const { result } = await renderHook(() => useAppColorScheme());

    expect(result.current).toBe('dark');
  });

  it('overrides the system scheme when the preference is light or dark', async () => {
    mockSettings('light');
    (useColorScheme as jest.Mock).mockReturnValue('dark');

    const { result } = await renderHook(() => useAppColorScheme());

    expect(result.current).toBe('light');
  });
});
