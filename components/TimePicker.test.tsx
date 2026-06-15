import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { PaperProvider } from 'react-native-paper';

import { TimePicker } from './TimePicker';
import { WHEEL_ITEM_HEIGHT } from './WheelColumn';

const mockSelectionAsync = Haptics.selectionAsync as jest.Mock;

function renderWithPaper(props: Partial<ComponentProps<typeof TimePicker>> = {}) {
  return render(
    <PaperProvider>
      <TimePicker time="07:30" onChange={jest.fn()} {...props} />
    </PaperProvider>,
  );
}

function scrollTo(label: string, index: number) {
  fireEvent(screen.getByLabelText(label), 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { y: index * WHEEL_ITEM_HEIGHT } },
  });
}

describe('TimePicker', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows the hour, minute and period wheels with the current value', async () => {
    await renderWithPaper({ time: '07:30' });

    expect(screen.getByLabelText('Hour').props.accessibilityValue).toMatchObject({ now: 6 }); // 7 is index 6 in 1-12
    expect(screen.getByLabelText('Minute').props.accessibilityValue).toMatchObject({ now: 30 });
    expect(screen.getByLabelText('AM or PM').props.accessibilityValue).toMatchObject({ now: 0 }); // AM
  });

  it('shows the correct wheels for an afternoon time', async () => {
    await renderWithPaper({ time: '13:05' });

    expect(screen.getByLabelText('Hour').props.accessibilityValue).toMatchObject({ now: 0 }); // 1 PM is index 0
    expect(screen.getByLabelText('Minute').props.accessibilityValue).toMatchObject({ now: 5 });
    expect(screen.getByLabelText('AM or PM').props.accessibilityValue).toMatchObject({ now: 1 }); // PM
  });

  it('calls onChange with the updated time when the hour wheel settles on a new value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ time: '07:30', onChange });

    scrollTo('Hour', 7); // index 7 -> 8

    expect(onChange).toHaveBeenCalledWith('08:30');
  });

  it('calls onChange with the updated time when the minute wheel settles on a new value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ time: '07:30', onChange });

    scrollTo('Minute', 45);

    expect(onChange).toHaveBeenCalledWith('07:45');
  });

  it('calls onChange with the updated time when the period wheel settles on a new value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ time: '07:30', onChange });

    scrollTo('AM or PM', 1); // PM

    expect(onChange).toHaveBeenCalledWith('19:30');
  });

  it('does not call onChange when a wheel settles back on its current value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ time: '07:30', onChange });

    scrollTo('Hour', 6); // 7 is already at index 6

    expect(onChange).not.toHaveBeenCalled();
    expect(mockSelectionAsync).not.toHaveBeenCalled();
  });

  it('triggers a selection haptic when a wheel settles on a new value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ time: '07:30', onChange });

    scrollTo('Minute', 0);

    expect(mockSelectionAsync).toHaveBeenCalledTimes(1);
  });

  describe('accessibility actions', () => {
    it('increases the value via the increment action', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ time: '07:30', onChange });

      fireEvent(screen.getByLabelText('Minute'), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      });

      expect(onChange).toHaveBeenCalledWith('07:31');
    });

    it('decreases the value via the decrement action', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ time: '07:30', onChange });

      fireEvent(screen.getByLabelText('Minute'), 'accessibilityAction', {
        nativeEvent: { actionName: 'decrement' },
      });

      expect(onChange).toHaveBeenCalledWith('07:29');
    });

    it('does not decrease the hour below the minimum value', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ time: '01:00', onChange });

      fireEvent(screen.getByLabelText('Hour'), 'accessibilityAction', {
        nativeEvent: { actionName: 'decrement' },
      });

      expect(onChange).not.toHaveBeenCalled();
    });

    it('does not increase the hour above the maximum value', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ time: '12:00', onChange });

      fireEvent(screen.getByLabelText('Hour'), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      });

      expect(onChange).not.toHaveBeenCalled();
    });

    it('toggles AM to PM via the increment action', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ time: '07:30', onChange });

      fireEvent(screen.getByLabelText('AM or PM'), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      });

      expect(onChange).toHaveBeenCalledWith('19:30');
    });
  });
});
