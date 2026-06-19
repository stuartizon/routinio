import * as Notifications from 'expo-notifications';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Portal, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { NotificationMode } from '../types/routine';
import { formatTime } from '../utils/time';
import { AccentChip } from './AccentChip';
import { FrequencyLabel } from './FrequencyLabel';
import { FrequencyPicker } from './FrequencyPicker';
import { TimePicker } from './TimePicker';

interface TimeFrequencyRowProps {
  time: string;
  frequency: number[];
  notificationMode: NotificationMode;
  notificationPermission?: boolean | null;
  onChangeNotificationMode: (mode: NotificationMode) => void;
  onChangeTime: (time: string) => void;
  onChangeFrequency: (frequency: number[]) => void;
  isTimeOpen: boolean;
  onTimeOpen: () => void;
  onTimeClose: () => void;
  isFrequencyOpen: boolean;
  onFrequencyOpen: () => void;
  onFrequencyClose: () => void;
}

/**
 * Schedule row on the create/edit routine screen: a bell toggle chip for
 * `notificationMode`, plus time/frequency chips (each opening a bottom
 * sheet picker) that only render while notifications are enabled — in
 * `'manual'` mode there's nothing to schedule, so they're hidden rather
 * than just disabled. Tapping the bell while permission was previously
 * denied re-requests permission instead of toggling the mode directly; see
 * docs/adr/0008-local-notifications-not-alarms.md for the permission
 * model this implements.
 */
export function TimeFrequencyRow({
  time,
  frequency,
  notificationMode,
  notificationPermission,
  onChangeNotificationMode,
  onChangeTime,
  onChangeFrequency,
  isTimeOpen,
  onTimeOpen,
  onTimeClose,
  isFrequencyOpen,
  onFrequencyOpen,
  onFrequencyClose,
}: TimeFrequencyRowProps) {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();

  async function handleNotificationChipPress() {
    if (notificationMode === 'manual' && notificationPermission === false) {
      const { granted } = await Notifications.requestPermissionsAsync();
      if (granted) {
        onChangeNotificationMode('notification');
      }
    } else {
      onChangeNotificationMode(notificationMode !== 'manual' ? 'manual' : 'notification');
    }
  }

  return (
    <>
      <View style={styles.row}>
        <AccentChip
          square
          selected={notificationMode !== 'manual'}
          onPress={handleNotificationChipPress}
          accessibilityLabel="Enable notification"
        >
          <Icon source={notificationMode !== 'manual' ? 'bell' : 'bell-off'} size={24} color={paperTheme.colors.primary} />
        </AccentChip>
        {notificationMode === 'notification' && (
          <>
            <AccentChip
              accessibilityLabel="Edit notification time"
              onPress={() => {
                Keyboard.dismiss();
                onTimeOpen();
              }}
            >
              <Text style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}>
                {formatTime(time)}
              </Text>
            </AccentChip>
            <AccentChip
              accessibilityLabel="Edit notification frequency"
              onPress={() => {
                Keyboard.dismiss();
                onFrequencyOpen();
              }}
            >
              <FrequencyLabel
                frequency={frequency}
                style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}
              />
            </AccentChip>
          </>
        )}
      </View>

      {notificationMode === 'notification' && isTimeOpen && (
        <Portal>
          <View style={styles.overlay} accessibilityViewIsModal>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close time picker"
              onPress={onTimeClose}
              style={[styles.scrim, { backgroundColor: paperTheme.colors.backdrop }]}
            />
            <View
              style={[
                styles.sheet,
                { backgroundColor: paperTheme.colors.surface, paddingBottom: insets.bottom },
              ]}
            >
              <View
                style={[styles.handle, { backgroundColor: paperTheme.colors.surfaceVariant }]}
                importantForAccessibility="no-hide-descendants"
              />
              <TimePicker time={time} onChange={onChangeTime} />
            </View>
          </View>
        </Portal>
      )}

      {notificationMode === 'notification' && isFrequencyOpen && (
        <Portal>
          <View style={styles.overlay} accessibilityViewIsModal>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close frequency picker"
              onPress={onFrequencyClose}
              style={[styles.scrim, { backgroundColor: paperTheme.colors.backdrop }]}
            />
            <View
              style={[
                styles.sheet,
                { backgroundColor: paperTheme.colors.surface, paddingBottom: insets.bottom },
              ]}
            >
              <View
                style={[styles.handle, { backgroundColor: paperTheme.colors.surfaceVariant }]}
                importantForAccessibility="no-hide-descendants"
              />
              <FrequencyPicker frequency={frequency} onChange={onChangeFrequency} />
            </View>
          </View>
        </Portal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  handle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: 8,
  },
});
