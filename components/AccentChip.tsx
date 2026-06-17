import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

interface AccentChipProps {
  onPress?: () => void;
  accessibilityLabel: string;
  selected?: boolean;
  square?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function AccentChip({ onPress, accessibilityLabel, selected, square, style, children }: AccentChipProps) {
  const paperTheme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { selected }}
      android_ripple={{ color: paperTheme.colors.primary }}
      style={({ pressed }) => [
        styles.chip,
        { borderColor: paperTheme.colors.primaryContainer },
        square && styles.square,
        pressed && { backgroundColor: paperTheme.colors.primaryContainer },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 44,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: '#E3F2FD',
    overflow: 'hidden',
  },
  square: {
    width: 44,
    paddingHorizontal: 0,
  },
});
