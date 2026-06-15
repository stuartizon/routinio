import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import type { AccessibilityActionEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

export const DURATION_PICKER_ITEM_HEIGHT = 48;

const VISIBLE_ROWS = 3;

const HOURS = Array.from({ length: 10 }, (_, index) => index); // 0-9
const MINUTES = Array.from({ length: 60 }, (_, index) => index); // 0-59
const SECONDS = Array.from({ length: 12 }, (_, index) => index * 5); // 0-55 in steps of 5

function closestValue(values: number[], target: number): number {
  return values.reduce((closest, value) =>
    Math.abs(value - target) < Math.abs(closest - target) ? value : closest);
}

interface DurationPickerProps {
  durationMinutes: number;
  onChange: (durationMinutes: number) => void;
}

export function DurationPicker({ durationMinutes, onChange }: DurationPickerProps) {
  const paperTheme = useTheme();
  const totalSeconds = Math.round(durationMinutes * 60);
  const hours = closestValue(HOURS, Math.floor(totalSeconds / 3600));
  const minutes = closestValue(MINUTES, Math.floor((totalSeconds % 3600) / 60));
  const seconds = closestValue(SECONDS, totalSeconds % 60);

  function handleChange(part: { hours?: number; minutes?: number; seconds?: number }) {
    const newHours = part.hours ?? hours;
    const newMinutes = part.minutes ?? minutes;
    const newSeconds = part.seconds ?? seconds;
    Haptics.selectionAsync();
    onChange(newHours * 60 + newMinutes + newSeconds / 60);
  }

  return (
    <View style={[styles.card, { backgroundColor: paperTheme.colors.surface }]}>
      <View
        pointerEvents="none"
        style={[styles.highlight, { backgroundColor: paperTheme.colors.secondaryContainer }]}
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

interface WheelColumnProps {
  values: number[];
  selectedValue: number;
  accessibilityLabel: string;
  onChange: (value: number) => void;
}

function WheelColumn({ values, selectedValue, accessibilityLabel, onChange }: WheelColumnProps) {
  const paperTheme = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  const selectedIndex = values.indexOf(selectedValue);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: selectedIndex * DURATION_PICKER_ITEM_HEIGHT, animated: false });
  }, [selectedIndex]);

  function handleMomentumScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const offsetY = event.nativeEvent.contentOffset.y;
    const rawIndex = Math.round(offsetY / DURATION_PICKER_ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(values.length - 1, rawIndex));

    if (clampedIndex !== selectedIndex) {
      onChange(values[clampedIndex]);
    } else {
      scrollRef.current?.scrollTo({ y: clampedIndex * DURATION_PICKER_ITEM_HEIGHT, animated: true });
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName === 'increment' && selectedIndex < values.length - 1) {
      onChange(values[selectedIndex + 1]);
    } else if (event.nativeEvent.actionName === 'decrement' && selectedIndex > 0) {
      onChange(values[selectedIndex - 1]);
    }
  }

  return (
    <View style={styles.column}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        snapToInterval={DURATION_PICKER_ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={handleMomentumScrollEnd}
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ min: values[0], max: values[values.length - 1], now: selectedValue }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={handleAccessibilityAction}
      >
        {values.map((value) => (
          <View key={value} style={styles.item}>
            <Text
              variant="headlineSmall"
              style={value === selectedValue ? undefined : { color: paperTheme.colors.outline }}
            >
              {String(value).padStart(2, '0')}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 24,
    borderRadius: 28,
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
  column: {
    flex: 1,
  },
  scroll: {
    height: DURATION_PICKER_ITEM_HEIGHT * VISIBLE_ROWS,
  },
  scrollContent: {
    paddingVertical: DURATION_PICKER_ITEM_HEIGHT,
  },
  item: {
    height: DURATION_PICKER_ITEM_HEIGHT,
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
