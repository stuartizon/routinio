import { fireEvent, render, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { Linking } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import Settings from './settings';
import { useSettingsContext } from '../contexts/SettingsContext';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('../contexts/SettingsContext');

const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseSettingsContext = useSettingsContext as jest.MockedFunction<typeof useSettingsContext>;

function renderScreen() {
  return render(
    <PaperProvider>
      <Settings />
    </PaperProvider>,
  );
}

describe('Settings', () => {
  const setTheme = jest.fn();

  beforeEach(() => {
    mockUseRouter.mockReturnValue({ back: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockUseSettingsContext.mockReturnValue({
      settings: { theme: 'default' },
      isLoading: false,
      setTheme,
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('has a back button that navigates back', async () => {
    const back = jest.fn();
    mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Back'));

    expect(back).toHaveBeenCalled();
  });

  describe('Theme', () => {
    it('shows the persisted theme preference as selected', async () => {
      mockUseSettingsContext.mockReturnValue({
        settings: { theme: 'dark' },
        isLoading: false,
        setTheme,
      });
      await renderScreen();

      const darkOption = screen.getByText('Dark');
      expect(darkOption).toBeOnTheScreen();
    });

    it('sets the theme to Light when Light is selected', async () => {
      await renderScreen();

      fireEvent.press(screen.getByText('Light'));

      expect(setTheme).toHaveBeenCalledWith('light');
    });

    it('sets the theme to Dark when Dark is selected', async () => {
      await renderScreen();

      fireEvent.press(screen.getByText('Dark'));

      expect(setTheme).toHaveBeenCalledWith('dark');
    });

    it('sets the theme to Default when Default is selected', async () => {
      mockUseSettingsContext.mockReturnValue({
        settings: { theme: 'dark' },
        isLoading: false,
        setTheme,
      });
      await renderScreen();

      fireEvent.press(screen.getByText('Default'));

      expect(setTheme).toHaveBeenCalledWith('default');
    });
  });

  describe('About', () => {
    it('renders the app name and version', async () => {
      await renderScreen();

      expect(screen.getByText('Routinio')).toBeOnTheScreen();
      expect(screen.getByText('Version 1.0.0')).toBeOnTheScreen();
    });

    it('credits the developer', async () => {
      await renderScreen();

      expect(screen.getByText('Developed by Stuart Izon')).toBeOnTheScreen();
    });

    it('credits Twemoji for the task icons', async () => {
      await renderScreen();

      expect(screen.getByText(/Task icons by Twemoji/)).toBeOnTheScreen();
    });

    it('opens the Twemoji license when the credit link is pressed', async () => {
      const openURLSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);

      await renderScreen();

      fireEvent.press(screen.getByRole('link'));

      expect(openURLSpy).toHaveBeenCalledWith('https://creativecommons.org/licenses/by/4.0/');
    });
  });
});
