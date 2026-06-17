import type { ComponentProps } from 'react';
import { useState } from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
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
      notificationMode="notification"
      onChangeNotificationMode={jest.fn()}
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
  await fireEvent.press(screen.getByLabelText('Edit notification time and frequency'));
}

describe('TimeFrequencyRow', () => {
  it('shows the notification toggle', async () => {
    await renderRow();

    expect(screen.getByLabelText('Enable notification')).toBeOnTheScreen();
  });

  it('marks the chip as selected when notificationMode is notification', async () => {
    await renderRow({ notificationMode: 'notification' });

    expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
  });

  it('marks the chip as unselected when notificationMode is manual', async () => {
    await renderRow({ notificationMode: 'manual' });

    expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: false }));
  });

  it('shows the time and frequency chip when notificationMode is notification', async () => {
    await renderRow({ notificationMode: 'notification' });

    expect(screen.getByText('7:00 AM · Every day')).toBeOnTheScreen();
  });

  it('hides the time and frequency chip when notificationMode is manual', async () => {
    await renderRow({ notificationMode: 'manual' });

    expect(screen.queryByText('7:00 AM · Every day')).toBeNull();
  });

  it('calls onChangeNotificationMode with notification when the toggle is pressed while off', async () => {
    const onChangeNotificationMode = jest.fn();
    await renderRow({ notificationMode: 'manual', onChangeNotificationMode });

    fireEvent.press(screen.getByLabelText('Enable notification'));

    expect(onChangeNotificationMode).toHaveBeenCalledWith('notification');
  });

  it('calls onChangeNotificationMode with manual when the toggle is pressed while on', async () => {
    const onChangeNotificationMode = jest.fn();
    await renderRow({ notificationMode: 'notification', onChangeNotificationMode });

    fireEvent.press(screen.getByLabelText('Enable notification'));

    expect(onChangeNotificationMode).toHaveBeenCalledWith('manual');
  });

  it('shows the formatted time and frequency label on the chip', async () => {
    await renderRow({ time: '07:00', frequency: [0, 1, 2, 3, 4, 5, 6] });

    expect(screen.getByText('7:00 AM · Every day')).toBeOnTheScreen();
  });

  it('shows the day-strip frequency label on the chip for arbitrary day combinations', async () => {
    await renderRow({ time: '07:00', frequency: [2, 4] });

    expect(screen.getByLabelText('every Tuesday and Thursday')).toBeOnTheScreen();
  });

  it('does not show the time picker or day toggles until the chip is pressed', async () => {
    await renderRow();

    expect(screen.queryByLabelText('Hour')).toBeNull();
    expect(screen.queryByLabelText('Monday')).toBeNull();
  });

  it('opens a sheet with the time picker and day toggles when the chip is pressed', async () => {
    await renderRow();

    await openSheet();

    expect(screen.getByLabelText('Hour')).toBeOnTheScreen();
    expect(screen.getByLabelText('Minute')).toBeOnTheScreen();
    expect(screen.getByLabelText('AM or PM')).toBeOnTheScreen();
    expect(screen.getByLabelText('Monday')).toBeOnTheScreen();
  });

  it('dismisses the keyboard when the chip is pressed, so the sheet is not hidden behind it', async () => {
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

  describe('requesting notification permission', () => {
    it('requests permission when the toggle is pressed to enable while permission is denied', async () => {
      const requestPermissions = Notifications.requestPermissionsAsync as jest.Mock;
      requestPermissions.mockResolvedValue({ granted: false });
      await renderRow({ notificationMode: 'manual', notificationPermission: false });

      fireEvent.press(screen.getByLabelText('Enable notification'));

      await waitFor(() => expect(requestPermissions).toHaveBeenCalled());
    });

    it('enables notification mode when permission is granted after requesting', async () => {
      const onChangeNotificationMode = jest.fn();
      (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
      await renderRow({ notificationMode: 'manual', notificationPermission: false, onChangeNotificationMode });

      fireEvent.press(screen.getByLabelText('Enable notification'));

      await waitFor(() => expect(onChangeNotificationMode).toHaveBeenCalledWith('notification'));
    });

    it('does not enable notification mode when permission remains denied after requesting', async () => {
      const onChangeNotificationMode = jest.fn();
      const requestPermissions = Notifications.requestPermissionsAsync as jest.Mock;
      requestPermissions.mockResolvedValue({ granted: false });
      await renderRow({ notificationMode: 'manual', notificationPermission: false, onChangeNotificationMode });

      fireEvent.press(screen.getByLabelText('Enable notification'));
      await waitFor(() => expect(requestPermissions).toHaveBeenCalled());

      expect(onChangeNotificationMode).not.toHaveBeenCalled();
    });

    it('does not request permission when toggling from notification to manual', async () => {
      const requestPermissions = Notifications.requestPermissionsAsync as jest.Mock;
      requestPermissions.mockClear();
      await renderRow({ notificationMode: 'notification', notificationPermission: false });

      fireEvent.press(screen.getByLabelText('Enable notification'));

      expect(requestPermissions).not.toHaveBeenCalled();
    });

    it('toggles normally without requesting permission when notificationPermission is not denied', async () => {
      const onChangeNotificationMode = jest.fn();
      const requestPermissions = Notifications.requestPermissionsAsync as jest.Mock;
      requestPermissions.mockClear();
      await renderRow({ notificationMode: 'manual', notificationPermission: true, onChangeNotificationMode });

      fireEvent.press(screen.getByLabelText('Enable notification'));

      expect(requestPermissions).not.toHaveBeenCalled();
      expect(onChangeNotificationMode).toHaveBeenCalledWith('notification');
    });
  });
});
