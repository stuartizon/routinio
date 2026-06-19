import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

interface EmptyTaskListProps {
  title?: string;
  hint?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * Empty-state placeholder (icon, title, hint) shown on the routine detail
 * screen when a routine has no tasks yet. `children` is for slotting in an
 * action below the hint text (e.g. an "Add task" button); title/hint have
 * defaults but can be overridden for other empty-task contexts.
 */
export function EmptyTaskList({
  title = 'No tasks yet',
  hint = 'Tap the + button to add a task to this routine.',
  style,
  children,
}: EmptyTaskListProps) {
  const paperTheme = useTheme();

  return (
    <View style={[styles.container, style]}>
      <Icon source="clipboard-text-outline" size={48} color={paperTheme.colors.onSurfaceVariant} />
      <Text variant="titleMedium" style={[styles.title, { color: paperTheme.colors.onSurfaceVariant }]}>
        {title}
      </Text>
      <Text variant="bodyMedium" style={[styles.hint, { color: paperTheme.colors.onSurfaceVariant }]}>
        {hint}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: {
    marginTop: 12,
  },
  hint: {
    marginTop: 4,
    textAlign: 'center',
  },
});
