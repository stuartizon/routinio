import type { ComponentProps } from 'react';
import { useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import { Keyboard } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { TimeFrequencyRow } from './TimeFrequencyRow';
import { WHEEL_ITEM_HEIGHT } from './WheelColumn';

type RowProps = Partial<ComponentProps<typeof TimeFrequencyRow>>;

function Harness(props: RowProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <TimeFrequencyRow
      time="07:00"
      frequency={[0, 1, 2, 3, 4, 5, 6]}
      onChangeTime={jest.fn()}
      onChangeFrequency={jest.fn()}
      isOpen={isOpen}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      {...props}
    />
  );
}

function renderRow(props: RowProps = {}) {
  return render(
    <PaperProvider>
      <Harness {...props} />
    </PaperProvider>,
  );
}

async function openSheet() {
  await fireEvent.press(screen.getByLabelText('Edit alarm time and frequency'));
}

describe('TimeFrequencyRow', () => {
  it('shows the formatted time and frequency label on the pill', async () => {
    await renderRow({ time: '07:00', frequency: [0, 1, 2, 3, 4, 5, 6] });

    expect(screen.getByText('7:00 AM · Every day')).toBeOnTheScreen();
  });

  it('shows the day-strip frequency label on the pill for arbitrary day combinations', async () => {
    await renderRow({ time: '07:00', frequency: [2, 4] });

    expect(screen.getByLabelText('every Tuesday and Thursday')).toBeOnTheScreen();
  });

  it('does not show the time picker or day toggles until the pill is pressed', async () => {
    await renderRow();

    expect(screen.queryByLabelText('Hour')).toBeNull();
    expect(screen.queryByLabelText('Monday')).toBeNull();
  });

  it('opens a sheet with the time picker and day toggles when the pill is pressed', async () => {
    await renderRow();

    await openSheet();

    expect(screen.getByLabelText('Hour')).toBeOnTheScreen();
    expect(screen.getByLabelText('Minute')).toBeOnTheScreen();
    expect(screen.getByLabelText('AM or PM')).toBeOnTheScreen();
    expect(screen.getByLabelText('Monday')).toBeOnTheScreen();
  });

  it('dismisses the keyboard when the pill is pressed, so the sheet is not hidden behind it', async () => {
    const dismissSpy = jest.spyOn(Keyboard, 'dismiss');
    await renderRow();

    await openSheet();

    expect(dismissSpy).toHaveBeenCalled();
  });

  it('calls onChangeTime when a time wheel settles on a new value', async () => {
    const onChangeTime = jest.fn();
    await renderRow({ time: '07:00', onChangeTime });

    await openSheet();
    fireEvent(screen.getByLabelText('Minute'), 'momentumScrollEnd', {
      nativeEvent: { contentOffset: { y: 30 * WHEEL_ITEM_HEIGHT } },
    });

    expect(onChangeTime).toHaveBeenCalledWith('07:30');
  });

  it('calls onChangeFrequency when a day toggle is pressed', async () => {
    const onChangeFrequency = jest.fn();
    await renderRow({ frequency: [1, 2, 3, 4, 5], onChangeFrequency });

    await openSheet();
    fireEvent.press(screen.getByLabelText('Sunday'));

    expect(onChangeFrequency).toHaveBeenCalledWith([0, 1, 2, 3, 4, 5]);
  });

  it('closes the sheet when the scrim is pressed', async () => {
    await renderRow();

    await openSheet();
    expect(screen.getByLabelText('Hour')).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('Close time and frequency picker'));

    expect(screen.queryByLabelText('Hour')).toBeNull();
  });
});
