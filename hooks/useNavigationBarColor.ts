import * as NavigationBar from 'expo-navigation-bar';
import { useEffect } from 'react';

export function useNavigationBarColor(color: string) {
  useEffect(() => {
    NavigationBar.setBackgroundColorAsync(color);
    NavigationBar.setButtonStyleAsync('dark');
  }, [color]);
}
