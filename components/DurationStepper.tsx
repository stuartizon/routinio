import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

import { formatDuration } from '../utils/time';

export const DURATION_STEP_MINUTES = 0.5;
export const MIN_DURATION_MINUTES = 0.5;

const HOLD_DELAY_MS = 400;
const HOLD_REPEAT_INTERVAL_MS = 100;

interface DurationStepperProps {
  durationMinutes: number;
  onDecrease: () => void;
  onIncrease: () => void;
}

export function DurationStepper({ durationMinutes, onDecrease, onIncrease }: DurationStepperProps) {
  const paperTheme = useTheme();
  const holdTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const repeatInterval = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const isRepeating = useRef(false);

  useEffect(() => () => clearTimers(), []);

  function clearTimers() {
    if (holdTimeout.current) {
      clearTimeout(holdTimeout.current);
      holdTimeout.current = undefined;
    }
    if (repeatInterval.current) {
      clearInterval(repeatInterval.current);
      repeatInterval.current = undefined;
    }
  }

  function triggerStep(step: () => void) {
    Haptics.selectionAsync();
    step();
  }

  function handlePressIn(step: () => void) {
    isRepeating.current = false;
    holdTimeout.current = setTimeout(() => {
      isRepeating.current = true;
      triggerStep(step);
      repeatInterval.current = setInterval(() => triggerStep(step), HOLD_REPEAT_INTERVAL_MS);
    }, HOLD_DELAY_MS);
  }

  function handlePress(step: () => void) {
    if (isRepeating.current) {
      isRepeating.current = false;
      return;
    }
    triggerStep(step);
  }

  return (
    <View style={[styles.durationCard, { backgroundColor: paperTheme.colors.surface }]}>
      <View style={styles.durationRow}>
        <IconButton
          icon="minus"
          accessibilityLabel="Decrease duration"
          onPressIn={() => handlePressIn(onDecrease)}
          onPressOut={clearTimers}
          onPress={() => handlePress(onDecrease)}
          disabled={durationMinutes <= MIN_DURATION_MINUTES}
          rippleColor="transparent"
        />
        <Text variant="titleMedium" style={styles.durationValue}>
          {formatDuration(durationMinutes)}
        </Text>
        <IconButton
          icon="plus"
          accessibilityLabel="Increase duration"
          onPressIn={() => handlePressIn(onIncrease)}
          onPressOut={clearTimers}
          onPress={() => handlePress(onIncrease)}
          rippleColor="transparent"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  durationCard: {
    marginTop: 40,
    borderRadius: 28,
    paddingVertical: 4,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  durationValue: {
    flex: 1,
    textAlign: 'center',
  },
});
