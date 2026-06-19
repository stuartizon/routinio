import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { formatTime24, parseTime } from '../utils/time';
import { WHEEL_ITEM_HEIGHT, WheelColumn } from './WheelColumn';

const HOURS = Array.from({ length: 12 }, (_, index) => index + 1); // 1-12
const MINUTES = Array.from({ length: 60 }, (_, index) => index); // 0-59
const PERIODS: ('AM' | 'PM')[] = ['AM', 'PM'];

interface TimePickerProps {
  time: string;
  onChange: (time: string) => void;
}

/**
 * Two-wheel (hour/minute) 12-hour clock time picker with an AM/PM wheel,
 * built from `WheelColumn`. Takes and returns the app's 24-hour "HH:mm"
 * string format (`time`/`onChange`), converting to/from 12-hour parts
 * internally via `parseTime`/`formatTime24` so callers never deal with
 * AM/PM directly. Used in the notification time bottom sheet.
 */
export function TimePicker({ time, onChange }: TimePickerProps) {
  const paperTheme = useTheme();
  const { hour12, minute, period } = parseTime(time);

  function handleChange(part: { hour12?: number; minute?: number; period?: 'AM' | 'PM' }) {
    const newHour12 = part.hour12 ?? hour12;
    const newMinute = part.minute ?? minute;
    const newPeriod = part.period ?? period;
    Haptics.selectionAsync();
    onChange(formatTime24(newHour12, newMinute, newPeriod));
  }

  return (
    <View style={styles.card}>
      <View
        pointerEvents="none"
        style={[styles.highlight, { backgroundColor: paperTheme.colors.primaryContainer }]}
      />
      <View style={styles.row}>
        <WheelColumn
          values={HOURS}
          selectedValue={hour12}
          accessibilityLabel="Hour"
          onChange={(value) => handleChange({ hour12: value })}
        />
        <Text variant="headlineSmall" style={[styles.separator, { color: paperTheme.colors.outline }]}>
          :
        </Text>
        <WheelColumn
          values={MINUTES}
          selectedValue={minute}
          accessibilityLabel="Minute"
          onChange={(value) => handleChange({ minute: value })}
        />
        <WheelColumn
          values={PERIODS}
          selectedValue={period}
          accessibilityLabel="AM or PM"
          onChange={(value) => handleChange({ period: value })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 24,
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  highlight: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: 8 + WHEEL_ITEM_HEIGHT,
    height: WHEEL_ITEM_HEIGHT,
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: {
    marginHorizontal: 4,
  },
});
