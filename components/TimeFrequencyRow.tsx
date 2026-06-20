import * as Notifications from 'expo-notifications';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Portal, Text, TouchableRipple, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { NotificationMode } from '../types/routine';
import { formatTime } from '../utils/time';
import { FrequencyLabel } from './FrequencyLabel';
import { FrequencyPicker } from './FrequencyPicker';
import { TimePicker } from './TimePicker';

// Expands the touch target of each flat control without affecting its
// visual size or the spacing between controls, since hitSlop doesn't take
// up layout space — matches the hitSlop IconButton uses internally.
const CONTROL_HIT_SLOP = { top: 10, left: 10, bottom: 10, right: 10 };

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
 * Schedule row on the create/edit routine screen: a bell toggle for
 * `notificationMode`, plus time/frequency controls (each opening a bottom
 * sheet picker) that only render while notifications are enabled — in
 * `'manual'` mode there's nothing to schedule, so they're hidden rather
 * than just disabled. Rendered flat (blue icon/text on a `TouchableRipple`,
 * no chip background/border), matching `ScheduleSummary`'s read-only look
 * on the view screen but in blue to signal these are tappable — see
 * docs/adr/0010-routine-view-edit-split.md. Tapping the bell while
 * permission was previously denied re-requests permission instead of
 * toggling the mode directly; see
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
        <TouchableRipple
          borderless
          centered
          onPress={handleNotificationChipPress}
          accessibilityRole="button"
          accessibilityLabel="Enable notification"
          accessibilityState={{ selected: notificationMode !== 'manual' }}
          rippleColor={paperTheme.colors.primaryContainer}
          hitSlop={CONTROL_HIT_SLOP}
          style={styles.control}
        >
          <Icon source={notificationMode !== 'manual' ? 'bell' : 'bell-off'} size={24} color={paperTheme.colors.primary} />
        </TouchableRipple>
        {notificationMode === 'notification' && (
          <>
            <TouchableRipple
              borderless
              accessibilityRole="button"
              accessibilityLabel="Edit notification time"
              rippleColor={paperTheme.colors.primaryContainer}
              hitSlop={CONTROL_HIT_SLOP}
              style={styles.control}
              onPress={() => {
                Keyboard.dismiss();
                onTimeOpen();
              }}
            >
              <Text style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}>
                {formatTime(time)}
              </Text>
            </TouchableRipple>
            <TouchableRipple
              borderless
              accessibilityRole="button"
              accessibilityLabel="Edit notification frequency"
              rippleColor={paperTheme.colors.primaryContainer}
              hitSlop={CONTROL_HIT_SLOP}
              style={styles.control}
              onPress={() => {
                Keyboard.dismiss();
                onFrequencyOpen();
              }}
            >
              <FrequencyLabel
                frequency={frequency}
                style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}
              />
            </TouchableRipple>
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
    gap: 8,
  },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    // Visual height only — `CONTROL_HIT_SLOP` (10 per side) tops the actual
    // tap target up to 52, above Material's 48dp minimum, so this can stay
    // closer to the icon/text's own size without shrinking the tap target.
    minHeight: 32,
    borderRadius: 8,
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
