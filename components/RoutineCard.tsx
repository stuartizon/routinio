import { StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

import { formatTime } from '../utils/time';
import type { Routine } from '../types/routine';

interface RoutineCardProps {
  routine: Routine;
}

export function RoutineCard({ routine }: RoutineCardProps) {
  const { colors } = useTheme();
  const totalMinutes = routine.tasks.reduce((total, task) => total + task.durationMinutes, 0);
  const taskLabel = routine.tasks.length === 1 ? 'task' : 'tasks';

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <View style={styles.row}>
        <IconButton
          icon="drag-horizontal-variant"
          iconColor={colors.outline}
          accessibilityLabel={`Reorder ${routine.name}`}
        />
        <View style={styles.info}>
          <Text variant="titleMedium">{routine.name}</Text>
          <Text variant="bodyMedium" style={styles.detail}>
            {formatTime(routine.time)} · {routine.recurrenceLabel}
          </Text>
          <Text variant="bodySmall" style={styles.detail}>
            {routine.tasks.length} {taskLabel} · {totalMinutes} min
          </Text>
        </View>
        <IconButton icon="play" mode="contained" accessibilityLabel={`Start ${routine.name}`} />
      </View>
    </View>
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
});
