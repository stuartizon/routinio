import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { ALL_DAYS, DAY_ABBREVIATIONS, DAY_NAMES } from '../utils/frequency';

interface FrequencyPickerProps {
  frequency: number[];
  onChange: (frequency: number[]) => void;
}

/**
 * Row of seven tappable day-of-week toggles for setting a routine's
 * frequency, used in the schedule editing sheet. At least one day must
 * stay selected — toggling off the last remaining day is a no-op rather
 * than allowing an empty frequency (which would mean "never repeats").
 */
export function FrequencyPicker({ frequency, onChange }: FrequencyPickerProps) {
  const paperTheme = useTheme();

  function toggleDay(day: number) {
    const checked = frequency.includes(day);

    if (checked && frequency.length === 1) {
      return;
    }

    Haptics.selectionAsync();

    const next = checked ? frequency.filter((value) => value !== day) : [...frequency, day];
    onChange(next.sort((a, b) => a - b));
  }

  return (
    <View style={styles.row}>
      {ALL_DAYS.map((day) => {
        const checked = frequency.includes(day);
        return (
          <Pressable
            key={day}
            accessibilityRole="checkbox"
            accessibilityLabel={DAY_NAMES[day]}
            accessibilityState={{ checked }}
            onPress={() => toggleDay(day)}
            hitSlop={4}
            style={[styles.day, checked && { backgroundColor: paperTheme.colors.primaryContainer }]}
          >
            <Text variant="labelLarge" style={checked ? { color: paperTheme.colors.onPrimaryContainer } : undefined}>
              {DAY_ABBREVIATIONS[day]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 16,
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
