import type { StyleProp, TextStyle } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { DAY_LETTERS, formatFrequency, getFrequencyLabel } from '../utils/frequency';

interface FrequencyLabelProps {
  frequency: number[];
  style?: StyleProp<TextStyle>;
}

/**
 * Renders a routine's frequency as compactly as possible: a short label
 * ("Every day", "Weekdays", etc.) when `getFrequencyLabel` has one, falling
 * back to a letter-per-day strip (today's selected days highlighted) for
 * combinations that don't — e.g. "Tue + Thu only". Used on routine cards
 * and the schedule row on the detail/edit screens.
 */
export function FrequencyLabel({ frequency, style }: FrequencyLabelProps) {
  const paperTheme = useTheme();
  const label = getFrequencyLabel(frequency);

  if (label !== null) {
    return <Text style={style}>{label}</Text>;
  }

  return (
    <Text accessibilityLabel={formatFrequency(frequency)}>
      {DAY_LETTERS.map((letter, day) => (
        <Text
          key={day}
          testID={`frequency-day-${day}`}
          style={[style, frequency.includes(day) ? null : { color: paperTheme.colors.outlineVariant }]}
        >
          {letter}
        </Text>
      ))}
    </Text>
  );
}
