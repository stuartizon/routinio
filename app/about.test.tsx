import { fireEvent, render, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { Linking } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import About from './about';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

function renderScreen() {
  return render(
    <PaperProvider>
      <About />
    </PaperProvider>,
  );
}

describe('About', () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ back: jest.fn() } as unknown as ReturnType<typeof useRouter>);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders the app name and version', async () => {
    await renderScreen();

    expect(screen.getByText('Routinio')).toBeOnTheScreen();
    expect(screen.getByText('Version 1.0.0')).toBeOnTheScreen();
  });

  it('has a back button that navigates back', async () => {
    const back = jest.fn();
    mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Back'));

    expect(back).toHaveBeenCalled();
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
