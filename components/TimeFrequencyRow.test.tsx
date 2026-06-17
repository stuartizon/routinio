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
  const [isTimeOpen, setIsTimeOpen] = useState(false);
  const [isFrequencyOpen, setIsFrequencyOpen] = useState(false);

  return (
    <TimeFrequencyRow
      time="07:00"
      frequency={[0, 1, 2, 3, 4, 5, 6]}
      notificationMode="notification"
      onChangeNotificationMode={jest.fn()}
      onChangeTime={jest.fn()}
      onChangeFrequency={jest.fn()}
      isTimeOpen={isTimeOpen}
      onTimeOpen={() => setIsTimeOpen(true)}
      onTimeClose={() => setIsTimeOpen(false)}
      isFrequencyOpen={isFrequencyOpen}
      onFrequencyOpen={() => setIsFrequencyOpen(true)}
      onFrequencyClose={() => setIsFrequencyOpen(false)}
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

async function openTimeSheet() {
  await fireEvent.press(screen.getByLabelText('Edit notification time'));
}

async function openFrequencySheet() {
  await fireEvent.press(screen.getByLabelText('Edit notification frequency'));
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

  it('shows the time chip when notificationMode is notification', async () => {
    await renderRow({ notificationMode: 'notification' });

    expect(screen.getByLabelText('Edit notification time')).toBeOnTheScreen();
  });

  it('shows the frequency chip when notificationMode is notification', async () => {
    await renderRow({ notificationMode: 'notification' });

    expect(screen.getByLabelText('Edit notification frequency')).toBeOnTheScreen();
  });

  it('hides the time and frequency chips when notificationMode is manual', async () => {
    await renderRow({ notificationMode: 'manual' });

    expect(screen.queryByLabelText('Edit notification time')).toBeNull();
    expect(screen.queryByLabelText('Edit notification frequency')).toBeNull();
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

  it('shows the formatted time on the time chip', async () => {
    await renderRow({ time: '07:00' });

    expect(screen.getByText('7:00 AM')).toBeOnTheScreen();
  });

  it('shows the frequency label on the frequency chip', async () => {
    await renderRow({ frequency: [0, 1, 2, 3, 4, 5, 6] });

    expect(screen.getByText('Every day')).toBeOnTheScreen();
  });

  it('shows the day-strip frequency label on the frequency chip for arbitrary day combinations', async () => {
    await renderRow({ time: '07:00', frequency: [2, 4] });

    expect(screen.getByLabelText('every Tuesday and Thursday')).toBeOnTheScreen();
  });

  it('does not show the time picker or day toggles until a chip is pressed', async () => {
    await renderRow();

    expect(screen.queryByLabelText('Hour')).toBeNull();
    expect(screen.queryByLabelText('Monday')).toBeNull();
  });

  it('opens a sheet with the time picker when the time chip is pressed', async () => {
    await renderRow();

    await openTimeSheet();

    expect(screen.getByLabelText('Hour')).toBeOnTheScreen();
    expect(screen.getByLabelText('Minute')).toBeOnTheScreen();
    expect(screen.getByLabelText('AM or PM')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Monday')).toBeNull();
  });

  it('opens a sheet with the day toggles when the frequency chip is pressed', async () => {
    await renderRow();

    await openFrequencySheet();

    expect(screen.getByLabelText('Monday')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Hour')).toBeNull();
  });

  it('dismisses the keyboard when the time chip is pressed, so the sheet is not hidden behind it', async () => {
    const dismissSpy = jest.spyOn(Keyboard, 'dismiss');
    await renderRow();

    await openTimeSheet();

    expect(dismissSpy).toHaveBeenCalled();
  });

  it('dismisses the keyboard when the frequency chip is pressed, so the sheet is not hidden behind it', async () => {
    const dismissSpy = jest.spyOn(Keyboard, 'dismiss');
    await renderRow();

    await openFrequencySheet();

    expect(dismissSpy).toHaveBeenCalled();
  });

  it('calls onChangeTime when a time wheel settles on a new value', async () => {
    const onChangeTime = jest.fn();
    await renderRow({ time: '07:00', onChangeTime });

    await openTimeSheet();
    fireEvent(screen.getByLabelText('Minute'), 'momentumScrollEnd', {
      nativeEvent: { contentOffset: { y: 30 * WHEEL_ITEM_HEIGHT } },
    });

    expect(onChangeTime).toHaveBeenCalledWith('07:30');
  });

  it('calls onChangeFrequency when a day toggle is pressed', async () => {
    const onChangeFrequency = jest.fn();
    await renderRow({ frequency: [1, 2, 3, 4, 5], onChangeFrequency });

    await openFrequencySheet();
    fireEvent.press(screen.getByLabelText('Sunday'));

    expect(onChangeFrequency).toHaveBeenCalledWith([0, 1, 2, 3, 4, 5]);
  });

  it('closes the time sheet when its scrim is pressed', async () => {
    await renderRow();

    await openTimeSheet();
    expect(screen.getByLabelText('Hour')).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('Close time picker'));

    expect(screen.queryByLabelText('Hour')).toBeNull();
  });

  it('closes the frequency sheet when its scrim is pressed', async () => {
    await renderRow();

    await openFrequencySheet();
    expect(screen.getByLabelText('Monday')).toBeOnTheScreen();

    await fireEvent.press(screen.getByLabelText('Close frequency picker'));

    expect(screen.queryByLabelText('Monday')).toBeNull();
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
