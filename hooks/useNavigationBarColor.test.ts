import { renderHook } from '@testing-library/react-native';
import * as NavigationBar from 'expo-navigation-bar';

import { useAppColorScheme } from './useAppColorScheme';
import { useNavigationBarColor } from './useNavigationBarColor';

jest.mock('./useAppColorScheme');

const mockUseAppColorScheme = useAppColorScheme as jest.MockedFunction<typeof useAppColorScheme>;

describe('useNavigationBarColor', () => {
  afterEach(() => jest.clearAllMocks());

  it('sets the background color and dark button style in light mode', async () => {
    mockUseAppColorScheme.mockReturnValue('light');

    await renderHook(() => useNavigationBarColor('#ECECF0'));

    expect(NavigationBar.setBackgroundColorAsync).toHaveBeenCalledWith('#ECECF0');
    expect(NavigationBar.setButtonStyleAsync).toHaveBeenCalledWith('dark');
  });

  it('sets a light button style in dark mode', async () => {
    mockUseAppColorScheme.mockReturnValue('dark');

    await renderHook(() => useNavigationBarColor('#1C1B1F'));

    expect(NavigationBar.setBackgroundColorAsync).toHaveBeenCalledWith('#1C1B1F');
    expect(NavigationBar.setButtonStyleAsync).toHaveBeenCalledWith('light');
  });

  it('updates the background color when the color changes', async () => {
    mockUseAppColorScheme.mockReturnValue('light');

    const { rerender } = await renderHook(
      ({ color }: { color: string }) => useNavigationBarColor(color),
      { initialProps: { color: '#ECECF0' } },
    );

    await rerender({ color: '#FFFFFF' });

    expect(NavigationBar.setBackgroundColorAsync).toHaveBeenLastCalledWith('#FFFFFF');
  });
});
