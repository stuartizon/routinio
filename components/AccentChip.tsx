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

/**
 * Blue-accented selectable chip — a `Pressable` styled to match the app's
 * chip design (time/frequency/icon pickers, notification toggle), used in
 * place of Paper's own `Chip` because Paper's chip doesn't support the
 * square, icon-only variant or the exact accent color used here. Pass
 * `square` for an icon-only/toggle chip; otherwise it sizes to its content.
 */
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
