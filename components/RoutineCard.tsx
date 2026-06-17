import * as Haptics from 'expo-haptics';
import type { AccessibilityActionEvent } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { Icon, IconButton, Text, TouchableRipple, useTheme } from 'react-native-paper';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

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

  const playScale = useSharedValue(1);
  const playAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playScale.value }],
  }));

  function handlePlayPressIn() {
    if (hasNoTasks) return;
    playScale.value = withTiming(1.5, { duration: 200, easing: Easing.out(Easing.cubic) });
  }

  function handlePlayPressOut() {
    if (hasNoTasks) return;
    playScale.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) });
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
    <TouchableRipple
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${routine.name}`}
      style={[
        styles.card,
        { backgroundColor: isActive ? colors.elevation.level3 : colors.surface },
      ]}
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
        <Animated.View style={playAnimatedStyle}>
          <IconButton
            icon="play"
            mode="contained"
            accessibilityLabel={`Start ${routine.name}`}
            iconColor={hasNoTasks ? colors.onSurfaceDisabled : undefined}
            containerColor={hasNoTasks ? colors.surfaceDisabled : undefined}
            onPress={handlePlayPress}
            onPressIn={handlePlayPressIn}
            onPressOut={handlePlayPressOut}
          />
        </Animated.View>
      </View>
    </TouchableRipple>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 28,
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
