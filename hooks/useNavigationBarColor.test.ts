import { renderHook } from '@testing-library/react-native';
import * as NavigationBar from 'expo-navigation-bar';

import { useNavigationBarColor } from './useNavigationBarColor';

describe('useNavigationBarColor', () => {
  afterEach(() => jest.clearAllMocks());

  it('sets the background color and dark button style on mount', async () => {
    await renderHook(() => useNavigationBarColor('#ECECF0'));

    expect(NavigationBar.setBackgroundColorAsync).toHaveBeenCalledWith('#ECECF0');
    expect(NavigationBar.setButtonStyleAsync).toHaveBeenCalledWith('dark');
  });

  it('updates the background color when the color changes', async () => {
    const { rerender } = await renderHook(
      ({ color }: { color: string }) => useNavigationBarColor(color),
      { initialProps: { color: '#ECECF0' } },
    );

    await rerender({ color: '#FFFFFF' });

    expect(NavigationBar.setBackgroundColorAsync).toHaveBeenLastCalledWith('#FFFFFF');
  });
});
