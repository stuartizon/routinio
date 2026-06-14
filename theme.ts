import { MD3LightTheme } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';

export const theme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#007FD6',
    onPrimary: '#FFFFFF',
    primaryContainer: '#9ECAFF',
    onPrimaryContainer: '#001D36',
    background: '#ECECF0',
    surface: '#FFFFFF',
    surfaceVariant: '#E0E0E0',
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level1: '#F7F7F7',
      level2: '#F1F1F1',
      level3: '#EBEBEB',
      level4: '#E8E8E8',
      level5: '#E3E3E3',
    },
  },
};
