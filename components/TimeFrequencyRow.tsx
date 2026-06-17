import * as Notifications from 'expo-notifications';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Chip, Icon, Portal, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { NotificationMode } from '../types/routine';
import { formatTime } from '../utils/time';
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
        <Chip
          icon={() => <Icon source={notificationMode !== 'manual' ? 'bell' : 'bell-off'} size={24} color={paperTheme.colors.primary} />}
          selected={notificationMode !== 'manual'}
          mode="flat"
          onPress={handleNotificationChipPress}
          accessibilityLabel="Enable notification"
          style={[styles.chip, styles.notificationChip, { borderColor: paperTheme.colors.primaryContainer }]}
          textStyle={[styles.notificationChipText, { color: paperTheme.colors.primary }]}
        >
          {null}
        </Chip>
        {notificationMode === 'notification' && (
          <>
            <Chip
              accessibilityLabel="Edit notification time"
              onPress={() => {
                Keyboard.dismiss();
                onTimeOpen();
              }}
              style={[styles.chip, { borderColor: paperTheme.colors.primaryContainer }]}
              textStyle={{ color: paperTheme.colors.primary, marginVertical: 10 }}
            >
              {formatTime(time)}
            </Chip>
            <Chip
              accessibilityLabel="Edit notification frequency"
              onPress={() => {
                Keyboard.dismiss();
                onFrequencyOpen();
              }}
              style={[styles.chip, { borderColor: paperTheme.colors.primaryContainer }]}
              textStyle={{ color: paperTheme.colors.primary, marginVertical: 10 }}
            >
              <FrequencyLabel
                frequency={frequency}
                style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}
              />
            </Chip>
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
  chip: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
  },
  notificationChip: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationChipText: {
    marginLeft: 4,
    marginRight: 4,
    marginVertical: 10,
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
