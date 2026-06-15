import * as Haptics from 'expo-haptics';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { WHEEL_ITEM_HEIGHT, WheelColumn } from './WheelColumn';

export const DURATION_PICKER_ITEM_HEIGHT = WHEEL_ITEM_HEIGHT;

const HOURS = Array.from({ length: 10 }, (_, index) => index); // 0-9
const MINUTES = Array.from({ length: 60 }, (_, index) => index); // 0-59
const SECONDS = Array.from({ length: 12 }, (_, index) => index * 5); // 0-55 in steps of 5

function closestValue(values: number[], target: number): number {
  return values.reduce((closest, value) =>
    Math.abs(value - target) < Math.abs(closest - target) ? value : closest);
}

interface DurationPickerProps {
  durationSeconds: number;
  onChange: (durationSeconds: number) => void;
}

export function DurationPicker({ durationSeconds, onChange }: DurationPickerProps) {
  const paperTheme = useTheme();
  const hours = closestValue(HOURS, Math.floor(durationSeconds / 3600));
  const minutes = closestValue(MINUTES, Math.floor((durationSeconds % 3600) / 60));
  const seconds = closestValue(SECONDS, durationSeconds % 60);

  function handleChange(part: { hours?: number; minutes?: number; seconds?: number }) {
    const newHours = part.hours ?? hours;
    const newMinutes = part.minutes ?? minutes;
    const newSeconds = part.seconds ?? seconds;
    Haptics.selectionAsync();
    onChange(newHours * 3600 + newMinutes * 60 + newSeconds);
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
          selectedValue={hours}
          accessibilityLabel="Hours"
          onChange={(value) => handleChange({ hours: value })}
        />
        <Text variant="bodyLarge" style={[styles.unit, { color: paperTheme.colors.outline }]}>
          hr
        </Text>
        <WheelColumn
          values={MINUTES}
          selectedValue={minutes}
          accessibilityLabel="Minutes"
          onChange={(value) => handleChange({ minutes: value })}
        />
        <Text variant="bodyLarge" style={[styles.unit, { color: paperTheme.colors.outline }]}>
          min
        </Text>
        <WheelColumn
          values={SECONDS}
          selectedValue={seconds}
          accessibilityLabel="Seconds"
          onChange={(value) => handleChange({ seconds: value })}
        />
        <Text variant="bodyLarge" style={[styles.unit, styles.lastUnit, { color: paperTheme.colors.outline }]}>
          sec
        </Text>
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
    top: 8 + DURATION_PICKER_ITEM_HEIGHT,
    height: DURATION_PICKER_ITEM_HEIGHT,
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unit: {
    marginHorizontal: 4,
  },
  lastUnit: {
    marginRight: 12,
  },
});
