import { useEffect, useRef } from 'react';
import type { AccessibilityActionEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

export const WHEEL_ITEM_HEIGHT = 48;

const VISIBLE_ROWS = 3;

interface WheelColumnProps<T extends string | number> {
  values: T[];
  selectedValue: T;
  accessibilityLabel: string;
  onChange: (value: T) => void;
}

/**
 * Single scrollable "wheel" of values that snaps to the centered item on
 * release — the building block behind `TimePicker` and `DurationPicker`.
 * Generic over `T` so it works for both numbers (hours/minutes/seconds)
 * and string unions (AM/PM). Exposes an `accessibilityRole="adjustable"`
 * increment/decrement action pair as a non-gesture alternative to
 * scrolling, for screen reader users.
 */
export function WheelColumn<T extends string | number>({
  values,
  selectedValue,
  accessibilityLabel,
  onChange,
}: WheelColumnProps<T>) {
  const paperTheme = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  const selectedIndex = values.indexOf(selectedValue);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: selectedIndex * WHEEL_ITEM_HEIGHT, animated: false });
  }, [selectedIndex]);

  function handleMomentumScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const offsetY = event.nativeEvent.contentOffset.y;
    const rawIndex = Math.round(offsetY / WHEEL_ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(values.length - 1, rawIndex));

    if (clampedIndex !== selectedIndex) {
      onChange(values[clampedIndex]);
    } else {
      scrollRef.current?.scrollTo({ y: clampedIndex * WHEEL_ITEM_HEIGHT, animated: true });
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
        snapToInterval={WHEEL_ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={handleMomentumScrollEnd}
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ min: 0, max: values.length - 1, now: selectedIndex }}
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
  column: {
    flex: 1,
  },
  scroll: {
    height: WHEEL_ITEM_HEIGHT * VISIBLE_ROWS,
  },
  scrollContent: {
    paddingVertical: WHEEL_ITEM_HEIGHT,
  },
  item: {
    height: WHEEL_ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
