import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';

/**
 * Light variant of the app's Material theme — applied when the system is
 * in light mode. See `darkTheme` below for the dark counterpart and
 * `app/_layout.tsx` for how the two are switched between.
 */
export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#007FD6',
    onPrimary: '#FFFFFF',
    primaryContainer: '#9ECAFF',
    onPrimaryContainer: '#001D36',
    secondary: '#4F7DA3',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#D8EAFF',
    onSecondaryContainer: '#0D3A5A',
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

/**
 * Dark variant of the app's Material theme — applied when the system is in
 * dark mode (see `app/_layout.tsx`). Background/surface/elevation follow
 * the standard Material dark elevation overlay scale (surfaces get
 * progressively lighter, not darker, as elevation increases) rather than
 * MD3DarkTheme's defaults, which leave `background` and `surface`
 * identical and make cards on the home screen indistinguishable from the
 * page behind them.
 */
export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#9ECAFF',
    onPrimary: '#003258',
    primaryContainer: '#00497D',
    onPrimaryContainer: '#D1E4FF',
    secondary: '#A8CCEC',
    onSecondary: '#0D3A5A',
    secondaryContainer: '#2C4F6E',
    onSecondaryContainer: '#D8EAFF',
    background: '#121212',
    surface: '#1E1E1E',
    surfaceVariant: '#2C2C2C',
    elevation: {
      ...MD3DarkTheme.colors.elevation,
      level1: '#242424',
      level2: '#272727',
      level3: '#2C2C2C',
      level4: '#2E2E2E',
      level5: '#333333',
    },
  },
};
