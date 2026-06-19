import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

import type { NotificationMode } from '../types/routine';
import { formatFrequency } from '../utils/frequency';
import { formatTime } from '../utils/time';
import { FrequencyLabel } from './FrequencyLabel';

interface ScheduleSummaryProps {
  time: string;
  frequency: number[];
  notificationMode: NotificationMode;
}

/**
 * Read-only counterpart to the bell/time/frequency portion of
 * `TimeFrequencyRow`, used on the routine view screen where the schedule
 * can be seen but not changed — no picker sheets, no press handlers.
 * Rendered in a muted grey/black (`onSurfaceVariant`) rather than
 * `TimeFrequencyRow`'s blue, so color reinforces the same distinction as
 * the interaction itself: blue means tappable (edit mode), grey/black
 * means informational only (view mode). Renders as a single accessible
 * element with one descriptive label so TalkBack announces the schedule
 * as one phrase rather than three separate controls.
 */
export function ScheduleSummary({ time, frequency, notificationMode }: ScheduleSummaryProps) {
  const paperTheme = useTheme();
  const notificationsEnabled = notificationMode === 'notification';

  const accessibilityLabel = notificationsEnabled
    ? `Notifies at ${formatTime(time)}, ${formatFrequency(frequency)}`
    : 'No notifications';

  return (
    <View style={styles.row} accessible accessibilityLabel={accessibilityLabel}>
      <Icon
        source={notificationMode !== 'manual' ? 'bell' : 'bell-off'}
        size={24}
        color={paperTheme.colors.onSurfaceVariant}
      />
      {notificationsEnabled && (
        <>
          <Text style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.onSurfaceVariant }]}>
            {formatTime(time)}
          </Text>
          <FrequencyLabel
            frequency={frequency}
            style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.onSurfaceVariant }]}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
