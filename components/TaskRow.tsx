import * as Haptics from 'expo-haptics';
import type { AccessibilityActionEvent } from 'react-native';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight, FadeOutLeft, FadeOutRight, LinearTransition } from 'react-native-reanimated';
import { Divider, IconButton, Text, useTheme } from 'react-native-paper';

import { getTaskIcon } from '../constants/taskIcons';
import type { Task } from '../types/routine';
import { getTaskDisplayName } from '../utils/taskDisplayName';
import { formatDuration } from '../utils/time';

interface TaskRowProps {
  task: Task;
  onEdit?: () => void;
  onDrag?: () => void;
  onDelete?: () => void;
  isActive?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  editable?: boolean;
}

/**
 * One row in the task list on the routine view/edit screens: icon, name,
 * duration. Not meant to be used standalone — rows are rendered inside a
 * single rounded card, so `isFirst`/`isLast` round only the outer corners
 * and suppress the divider after the last row. Also hosts the drag handle,
 * a delete control, and the accessible move-up/move-down alternative for
 * reordering. When `editable` is `false` (read-only view screen), the drag
 * handle, edit control, and delete control are omitted entirely rather than
 * hidden in place, so the icon/name/duration columns start flush left (with
 * their own small inset, see `pressableInset`) instead of leaving a reserved
 * gap. The view and edit screens share a single `DraggableFlatList`/row
 * instance and just flip `editable` as the routine detail screen's mode
 * changes, so the handle/edit/delete controls' mount/unmount (animated with
 * `FadeInLeft`/`FadeOutLeft` and `FadeInRight`/`FadeOutRight` respectively)
 * and the resulting shift of the icon/name/duration columns (animated via
 * the `layout` transition on their wrapping `Animated.View`) play out as
 * smooth in-place transitions rather than a hard cut. The task content
 * itself is never interactive — tapping it does nothing in either mode;
 * navigating to the task's own edit screen is only possible via the edit
 * control (`onEdit`), which sits to the right of the task content, next to
 * the delete control. `onDelete` is called when the delete control is
 * pressed — the row itself shows no confirmation, that's the caller's
 * responsibility (the routine detail screen shows a confirmation dialog
 * before actually removing the task from the draft).
 */
export function TaskRow({
  task,
  onEdit,
  onDrag,
  onDelete,
  isActive = false,
  isFirst = false,
  isLast = false,
  onMoveUp,
  onMoveDown,
  editable = true,
}: TaskRowProps) {
  const { colors } = useTheme();
  const icon = getTaskIcon(task.icon);
  const displayName = getTaskDisplayName(task);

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
        {editable && (
          <Animated.View entering={FadeInLeft.duration(180)} exiting={FadeOutLeft.duration(180)}>
            <IconButton
              icon="drag-horizontal-variant"
              iconColor={colors.outline}
              rippleColor="transparent"
              accessibilityLabel={`Reorder ${displayName}`}
              accessibilityActions={accessibilityActions}
              onAccessibilityAction={handleAccessibilityAction}
              onPressIn={handleDragStart}
            />
          </Animated.View>
        )}
        <Animated.View style={styles.pressableWrapper} layout={LinearTransition.duration(180)}>
          <View
            accessibilityLabel={displayName}
            style={[styles.pressable, !editable && styles.pressableInset]}
          >
            <View style={[styles.icon, !editable && styles.iconNoHandle]}>
              {icon && <Image testID="task-icon" source={icon.source} style={styles.iconImage} accessible={false} />}
            </View>
            <View style={styles.info}>
              <Text variant="titleMedium">{displayName}</Text>
              <Text variant="bodySmall" style={styles.detail}>
                {formatDuration(task.durationSeconds)}
              </Text>
            </View>
          </View>
        </Animated.View>
        {editable && (
          <Animated.View entering={FadeInRight.duration(180)} exiting={FadeOutRight.duration(180)}>
            <IconButton
              icon="pencil"
              iconColor={colors.outline}
              rippleColor="transparent"
              accessibilityLabel={`Edit ${displayName}`}
              style={styles.editButton}
              onPress={onEdit}
            />
          </Animated.View>
        )}
        {editable && (
          <Animated.View entering={FadeInRight.duration(180)} exiting={FadeOutRight.duration(180)}>
            <IconButton
              icon="delete"
              iconColor={colors.outline}
              rippleColor="transparent"
              accessibilityLabel={`Delete ${displayName}`}
              onPress={onDelete}
            />
          </Animated.View>
        )}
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
  pressableWrapper: {
    flex: 1,
  },
  pressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingRight: 16,
  },
  // Only applied when `editable` is false: with no drag handle ahead of it,
  // the row needs its own left inset instead of relying on the handle's
  // margin for breathing room from the card's edge.
  pressableInset: {
    paddingLeft: 16,
  },
  icon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
    marginRight: 8,
  },
  // Cancels `icon`'s negative marginLeft (which tucks the icon closer to
  // the drag handle) when there's no handle to tuck against.
  iconNoHandle: {
    marginLeft: 0,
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
  // Halves the default IconButton margin (6 on every side) on the side
  // facing the adjacent delete control, tightening the gap between them.
  editButton: {
    marginRight: 0,
  },
});
