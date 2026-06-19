import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import type { AccessibilityActionEvent } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { Icon, IconButton, Surface, Text, TouchableRipple, useTheme } from 'react-native-paper';

import { formatDuration, formatTime } from '../utils/time';
import type { Routine } from '../types/routine';
import { FrequencyLabel } from './FrequencyLabel';

interface RoutineCardProps {
  routine: Routine;
  onPress?: () => void;
  onPlay?: () => void;
  onPlayDisabled?: () => void;
  onDrag?: () => void;
  isActive?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

/**
 * One row on the home screen's routine list: name, schedule/notification
 * summary, task count + total duration, and a play button. Also hosts the
 * drag handle and the accessible move-up/move-down alternative for
 * reordering (screen readers can't perform a drag gesture) — `isFirst`/
 * `isLast` control which of those two actions are offered. The play button
 * is disabled (and calls `onPlayDisabled` instead of `onPlay`) when the
 * routine has no tasks, since there'd be nothing to run.
 */
export function RoutineCard({
  routine,
  onPress,
  onPlay,
  onPlayDisabled,
  onDrag,
  isActive = false,
  isFirst = false,
  isLast = false,
  onMoveUp,
  onMoveDown,
}: RoutineCardProps) {
  const { colors } = useTheme();
  const totalSeconds = routine.tasks.reduce((total, task) => total + task.durationSeconds, 0);
  const taskLabel = routine.tasks.length === 1 ? 'task' : 'tasks';

  const hasNoTasks = routine.tasks.length === 0;

  const [isPlayPressed, setIsPlayPressed] = useState(false);

  function handlePlayPressIn() {
    if (hasNoTasks) return;
    setIsPlayPressed(true);
  }

  function handlePlayPressOut() {
    if (hasNoTasks) return;
    setIsPlayPressed(false);
  }

  function handlePlayPress() {
    if (hasNoTasks) {
      onPlayDisabled?.();
    } else {
      onPlay?.();
    }
  }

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
    <Surface
      elevation={isActive ? 2 : 1}
      style={[
        styles.card,
        { backgroundColor: isActive ? colors.elevation.level3 : colors.surface },
      ]}
    >
      <TouchableRipple
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${routine.name}`}
        style={styles.touchable}
      >
        <View style={styles.row}>
          <IconButton
            icon="drag-horizontal-variant"
            iconColor={colors.outline}
            rippleColor="transparent"
            accessibilityLabel={`Reorder ${routine.name}`}
            accessibilityActions={accessibilityActions}
            onAccessibilityAction={handleAccessibilityAction}
            onPressIn={handleDragStart}
          />
          <View style={styles.info}>
            <Text variant="titleMedium">{routine.name}</Text>
            <View style={[styles.detail, styles.timeRow]}>
              {routine.notificationMode === 'notification' ? (
                <>
                  <View style={styles.timeIcon}>
                    <Icon source="bell-outline" size={16} color={colors.onSurfaceVariant} />
                  </View>
                  <Text variant="bodyMedium" style={styles.timeText}>
                    {formatTime(routine.time)} · <FrequencyLabel frequency={routine.frequency} />
                  </Text>
                </>
              ) : (
                <>
                  <View style={styles.timeIcon}>
                    <Icon source="bell-off-outline" size={16} color={colors.onSurfaceVariant} />
                  </View>
                  <Text variant="bodyMedium" style={styles.timeText}>Manual only</Text>
                </>
              )}
            </View>
            <Text variant="bodySmall" style={styles.detail}>
              {routine.tasks.length === 0
                ? 'No tasks'
                : `${routine.tasks.length} ${taskLabel} · ${formatDuration(totalSeconds)}`}
            </Text>
          </View>
          <IconButton
            icon="play"
            size={35}
            accessibilityLabel={`Start ${routine.name}`}
            iconColor={hasNoTasks ? colors.onSurfaceDisabled : isPlayPressed ? colors.primary : '#000000'}
            rippleColor="transparent"
            onPress={handlePlayPress}
            onPressIn={handlePlayPressIn}
            onPressOut={handlePlayPressOut}
          />
        </View>
      </TouchableRipple>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 28,
  },
  touchable: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingRight: 12,
  },
  info: {
    flex: 1,
  },
  detail: {
    marginTop: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timeIcon: {
    marginTop: 2,
  },
  timeText: {
    marginLeft: 4,
  },
});
