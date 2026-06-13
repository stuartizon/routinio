import { StyleSheet, View } from 'react-native';
import { Card, IconButton, Text } from 'react-native-paper';

import { formatTime } from '../utils/time';
import type { Routine } from '../types/routine';

interface RoutineCardProps {
  routine: Routine;
}

export function RoutineCard({ routine }: RoutineCardProps) {
  const totalMinutes = routine.tasks.reduce((total, task) => total + task.durationMinutes, 0);
  const taskLabel = routine.tasks.length === 1 ? 'task' : 'tasks';

  return (
    <Card mode="outlined" style={styles.card}>
      <View style={styles.row}>
        <IconButton icon="drag-vertical" accessibilityLabel={`Reorder ${routine.name}`} />
        <View style={styles.info}>
          <Text variant="titleMedium">{routine.name}</Text>
          <Text variant="bodyMedium">
            {formatTime(routine.time)} · {routine.recurrenceLabel}
          </Text>
        </View>
        <Text variant="bodyMedium" style={styles.summary}>
          {routine.tasks.length} {taskLabel} · {totalMinutes} min
        </Text>
        <IconButton icon="play" mode="contained" accessibilityLabel={`Start ${routine.name}`} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },
  info: {
    flex: 1,
  },
  summary: {
    marginRight: 8,
    textAlign: 'right',
  },
});
