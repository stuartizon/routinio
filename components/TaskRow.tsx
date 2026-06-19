import * as Haptics from 'expo-haptics';
import type { AccessibilityActionEvent } from 'react-native';
import { Image, StyleSheet, View } from 'react-native';
import { Divider, IconButton, Text, TouchableRipple, useTheme } from 'react-native-paper';

import { getTaskIcon } from '../constants/taskIcons';
import type { Task } from '../types/routine';
import { formatDuration } from '../utils/time';

interface TaskRowProps {
  task: Task;
  onPress?: () => void;
  onDrag?: () => void;
  isActive?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

/**
 * One row in the task list on the routine detail screen: icon, name,
 * duration. Not meant to be used standalone — rows are rendered inside a
 * single rounded card, so `isFirst`/`isLast` round only the outer corners
 * and suppress the divider after the last row. Also hosts the drag handle
 * and the accessible move-up/move-down alternative for reordering.
 */
export function TaskRow({
  task,
  onPress,
  onDrag,
  isActive = false,
  isFirst = false,
  isLast = false,
  onMoveUp,
  onMoveDown,
}: TaskRowProps) {
  const { colors } = useTheme();
  const icon = getTaskIcon(task.icon);

  const accessibilityActions = [
    ...(!isFirst ? [{ name: 'moveUp', label: 'Move up' }] : []),
    ...(!isLast ? [{ name: 'moveDown', label: 'Move down' }] : []),
  ];

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'moveUp':
        onMoveUp?.();
        break;
      case 'moveDown':
        onMoveDown?.();
        break;
    }
  }

  function handleDragStart() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDrag?.();
  }

  return (
    <View
      testID="task-row"
      style={[
        { backgroundColor: isActive ? colors.elevation.level3 : colors.surface },
        isFirst && styles.firstRow,
        isLast && styles.lastRow,
      ]}
    >
      <View style={styles.row}>
        <IconButton
          icon="drag-horizontal-variant"
          iconColor={colors.outline}
          rippleColor="transparent"
          accessibilityLabel={`Reorder ${task.name}`}
          accessibilityActions={accessibilityActions}
          onAccessibilityAction={handleAccessibilityAction}
          onPressIn={handleDragStart}
        />
        <TouchableRipple
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${task.name}`}
          style={styles.pressable}
        >
          <>
            <View style={styles.icon}>
              {icon && <Image testID="task-icon" source={icon.source} style={styles.iconImage} accessible={false} />}
            </View>
            <View style={styles.info}>
              <Text variant="titleMedium">{task.name}</Text>
              <Text variant="bodySmall" style={styles.detail}>
                {formatDuration(task.durationSeconds)}
              </Text>
            </View>
          </>
        </TouchableRipple>
      </View>
      {!isLast && <Divider testID="task-divider" style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  firstRow: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  lastRow: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  pressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingRight: 16,
  },
  icon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
    marginRight: 8,
  },
  iconImage: {
    width: 24,
    height: 24,
  },
  info: {
    flex: 1,
  },
  detail: {
    marginTop: 2,
  },
  divider: {
    marginHorizontal: 16,
  },
});
