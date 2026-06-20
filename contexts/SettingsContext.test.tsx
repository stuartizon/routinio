import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Text, TouchableOpacity } from 'react-native';

import { SettingsProvider, useSettingsContext } from './SettingsContext';
import { loadSettings, saveSettings } from '../storage/settings';

jest.mock('../storage/settings');

const mockLoadSettings = loadSettings as jest.MockedFunction<typeof loadSettings>;
const mockSaveSettings = saveSettings as jest.MockedFunction<typeof saveSettings>;

function ThemeDisplay() {
  const { settings } = useSettingsContext();
  return <Text>{settings.theme}</Text>;
}

function SetDarkButton() {
  const { setTheme } = useSettingsContext();
  return (
    <TouchableOpacity onPress={() => setTheme('dark')}>
      <Text>Set dark</Text>
    </TouchableOpacity>
  );
}

describe('SettingsContext', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('shares settings state between consumers', async () => {
    mockLoadSettings.mockResolvedValue({ theme: 'default' });

    await act(async () => {
      render(
        <SettingsProvider>
          <ThemeDisplay />
          <SetDarkButton />
        </SettingsProvider>,
      );
    });

    await waitFor(() => expect(screen.getByText('default')).toBeOnTheScreen());

    await fireEvent.press(screen.getByText('Set dark'));

    await waitFor(() => expect(screen.getByText('dark')).toBeOnTheScreen());
    expect(mockSaveSettings).toHaveBeenCalledWith({ theme: 'dark' });
  });
});
