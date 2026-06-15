import type { ComponentProps } from 'react';
import { act } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { PaperProvider } from 'react-native-paper';

import { DurationStepper, MIN_DURATION_MINUTES } from './DurationStepper';

const mockSelectionAsync = Haptics.selectionAsync as jest.Mock;

function renderWithPaper(props: Partial<ComponentProps<typeof DurationStepper>> = {}) {
  return render(
    <PaperProvider>
      <DurationStepper
        durationMinutes={2}
        onDecrease={jest.fn()}
        onIncrease={jest.fn()}
        {...props}
      />
    </PaperProvider>,
  );
}

describe('DurationStepper', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the formatted duration', async () => {
    await renderWithPaper({ durationMinutes: 90 });

    expect(screen.getByText('1 hr 30 min')).toBeOnTheScreen();
  });

  it('calls onIncrease once for a single tap', async () => {
    const onIncrease = jest.fn();
    await renderWithPaper({ onIncrease });

    await fireEvent.press(screen.getByLabelText('Increase duration'));

    expect(onIncrease).toHaveBeenCalledTimes(1);
  });

  it('calls onDecrease once for a single tap', async () => {
    const onDecrease = jest.fn();
    await renderWithPaper({ onDecrease });

    await fireEvent.press(screen.getByLabelText('Decrease duration'));

    expect(onDecrease).toHaveBeenCalledTimes(1);
  });

  it('triggers a selection haptic once per tap', async () => {
    await renderWithPaper();

    await fireEvent.press(screen.getByLabelText('Increase duration'));
    await fireEvent.press(screen.getByLabelText('Decrease duration'));

    expect(mockSelectionAsync).toHaveBeenCalledTimes(2);
  });

  it('disables the decrease button at the minimum duration', async () => {
    await renderWithPaper({ durationMinutes: MIN_DURATION_MINUTES });

    expect(screen.getByLabelText('Decrease duration')).toBeDisabled();
  });

  describe('holding a button', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('repeatedly calls onIncrease while held, and stops once released', async () => {
      const onIncrease = jest.fn();
      await renderWithPaper({ onIncrease });
      const button = screen.getByLabelText('Increase duration');

      await fireEvent(button, 'pressIn');
      expect(onIncrease).not.toHaveBeenCalled();

      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      expect(onIncrease).toHaveBeenCalledTimes(1);

      await act(async () => {
        jest.advanceTimersByTime(300);
      });
      expect(onIncrease).toHaveBeenCalledTimes(4);

      await fireEvent(button, 'pressOut');

      await act(async () => {
        jest.advanceTimersByTime(1000);
      });
      expect(onIncrease).toHaveBeenCalledTimes(4);
    });

    it('triggers a selection haptic only at the start and end of a hold', async () => {
      const onIncrease = jest.fn();
      await renderWithPaper({ onIncrease });
      const button = screen.getByLabelText('Increase duration');

      await fireEvent(button, 'pressIn');
      await act(async () => {
        jest.advanceTimersByTime(700);
      });
      expect(mockSelectionAsync).toHaveBeenCalledTimes(1);

      await fireEvent(button, 'pressOut');
      expect(mockSelectionAsync).toHaveBeenCalledTimes(2);
    });

    it('does not double-fire onIncrease when a held press is released', async () => {
      const onIncrease = jest.fn();
      await renderWithPaper({ onIncrease });
      const button = screen.getByLabelText('Increase duration');

      await fireEvent(button, 'pressIn');
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      await fireEvent(button, 'pressOut');
      await fireEvent.press(button);

      expect(onIncrease).toHaveBeenCalledTimes(1);
    });

    it('calls onIncrease once for a quick tap that releases before the hold delay', async () => {
      const onIncrease = jest.fn();
      await renderWithPaper({ onIncrease });
      const button = screen.getByLabelText('Increase duration');

      await fireEvent(button, 'pressIn');
      await act(async () => {
        jest.advanceTimersByTime(100);
      });
      await fireEvent(button, 'pressOut');
      await fireEvent.press(button);

      expect(onIncrease).toHaveBeenCalledTimes(1);
    });
  });
});
