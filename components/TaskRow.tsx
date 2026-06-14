import * as Haptics from 'expo-haptics';
import type { AccessibilityActionEvent } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { Divider, IconButton, Text, useTheme } from 'react-native-paper';

import type { Task } from '../types/routine';

interface TaskRowProps {
  task: Task;
  onDrag?: () => void;
  isActive?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function TaskRow({
  task,
  onDrag,
  isActive = false,
  isFirst = false,
  isLast = false,
  onMoveUp,
  onMoveDown,
}: TaskRowProps) {
  const { colors } = useTheme();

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
    <View style={{ backgroundColor: isActive ? colors.elevation.level3 : 'transparent' }}>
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
        <Text variant="titleLarge" style={styles.emoji} accessible={false}>
          {task.emoji ?? ''}
        </Text>
        <View style={styles.info}>
          <Text variant="titleMedium">{task.name}</Text>
          <Text variant="bodySmall" style={styles.detail}>
            {task.durationMinutes} min
          </Text>
        </View>
      </View>
      {!isLast && <Divider testID="task-divider" style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingRight: 16,
  },
  emoji: {
    width: 32,
    textAlign: 'center',
    marginLeft: -8,
    marginRight: 8,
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
