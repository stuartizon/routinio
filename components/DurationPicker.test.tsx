import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { PaperProvider } from 'react-native-paper';

import { DURATION_PICKER_ITEM_HEIGHT, DurationPicker } from './DurationPicker';

const mockSelectionAsync = Haptics.selectionAsync as jest.Mock;

function renderWithPaper(props: Partial<ComponentProps<typeof DurationPicker>> = {}) {
  return render(
    <PaperProvider>
      <DurationPicker durationSeconds={90 * 60} onChange={jest.fn()} {...props} />
    </PaperProvider>,
  );
}

function scrollTo(label: string, index: number) {
  fireEvent(screen.getByLabelText(label), 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { y: index * DURATION_PICKER_ITEM_HEIGHT } },
  });
}

describe('DurationPicker', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows the hours, minutes and seconds wheels with the current value', async () => {
    await renderWithPaper({ durationSeconds: 90 * 60 }); // 1 hr 30 min

    expect(screen.getByLabelText('Hours').props.accessibilityValue).toMatchObject({ now: 1 });
    expect(screen.getByLabelText('Minutes').props.accessibilityValue).toMatchObject({ now: 30 });
    expect(screen.getByLabelText('Seconds').props.accessibilityValue).toMatchObject({ now: 0 });
  });

  it('calls onChange with the updated duration when the hours wheel settles on a new value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ durationSeconds: 90 * 60, onChange });

    scrollTo('Hours', 2);

    expect(onChange).toHaveBeenCalledWith(150 * 60); // 2 hr 30 min
  });

  it('calls onChange with the updated duration when the minutes wheel settles on a new value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ durationSeconds: 90 * 60, onChange });

    scrollTo('Minutes', 45);

    expect(onChange).toHaveBeenCalledWith(105 * 60); // 1 hr 45 min
  });

  it('snaps the seconds wheel to 5-second increments', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ durationSeconds: 90 * 60, onChange });

    scrollTo('Seconds', 1); // index 1 -> 5 sec

    expect(onChange).toHaveBeenCalledWith(90 * 60 + 5); // 1 hr 30 min 5 sec
  });

  it('clamps the hours wheel to its maximum value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ durationSeconds: 90 * 60, onChange });

    scrollTo('Hours', 99);

    expect(onChange).toHaveBeenCalledWith((9 * 60 + 30) * 60); // 9 hr 30 min, clamped
  });

  it('does not call onChange when a wheel settles back on its current value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ durationSeconds: 90 * 60, onChange });

    scrollTo('Hours', 1);

    expect(onChange).not.toHaveBeenCalled();
    expect(mockSelectionAsync).not.toHaveBeenCalled();
  });

  it('triggers a selection haptic when a wheel settles on a new value', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ durationSeconds: 90 * 60, onChange });

    scrollTo('Minutes', 0);

    expect(mockSelectionAsync).toHaveBeenCalledTimes(1);
  });

  describe('accessibility actions', () => {
    it('increases the value via the increment action', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ durationSeconds: 90 * 60, onChange });

      fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      });

      expect(onChange).toHaveBeenCalledWith(91 * 60); // 1 hr 31 min
    });

    it('decreases the value via the decrement action', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ durationSeconds: 90 * 60, onChange });

      fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', {
        nativeEvent: { actionName: 'decrement' },
      });

      expect(onChange).toHaveBeenCalledWith(89 * 60); // 1 hr 29 min
    });

    it('does not decrease below the minimum value', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ durationSeconds: 0, onChange });

      fireEvent(screen.getByLabelText('Hours'), 'accessibilityAction', {
        nativeEvent: { actionName: 'decrement' },
      });

      expect(onChange).not.toHaveBeenCalled();
    });

    it('does not increase above the maximum value', async () => {
      const onChange = jest.fn();
      await renderWithPaper({ durationSeconds: (9 * 60 + 59) * 60 + 55, onChange });

      fireEvent(screen.getByLabelText('Seconds'), 'accessibilityAction', {
        nativeEvent: { actionName: 'increment' },
      });

      expect(onChange).not.toHaveBeenCalled();
    });
  });
});
