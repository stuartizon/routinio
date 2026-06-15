import type { StyleProp, TextStyle } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { DAY_LETTERS, formatFrequency, getFrequencyLabel } from '../utils/frequency';

interface FrequencyLabelProps {
  frequency: number[];
  style?: StyleProp<TextStyle>;
}

export function FrequencyLabel({ frequency, style }: FrequencyLabelProps) {
  const paperTheme = useTheme();
  const label = getFrequencyLabel(frequency);

  if (label !== null) {
    return <Text style={style}>{label}</Text>;
  }

  return (
    <Text style={style} accessibilityLabel={formatFrequency(frequency)}>
      {DAY_LETTERS.map((letter, day) => (
        <Text
          key={day}
          testID={`frequency-day-${day}`}
          style={frequency.includes(day) ? undefined : { color: paperTheme.colors.outlineVariant }}
        >
          {letter}
        </Text>
      ))}
    </Text>
  );
}
