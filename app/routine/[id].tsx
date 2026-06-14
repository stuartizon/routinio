import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Appbar, Icon, Text, useTheme } from 'react-native-paper';

import { formatTime } from '../../utils/time';
import { useRoutines } from '../../hooks/useRoutines';

export default function RoutineDetail() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines } = useRoutines();
  const routine = routines.find((candidate) => candidate.id === id);

  const totalMinutes = routine?.tasks.reduce((total, task) => total + task.durationMinutes, 0) ?? 0;
  const taskLabel = routine?.tasks.length === 1 ? 'task' : 'tasks';

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={routine?.name ?? ''} />
      </Appbar.Header>
      {routine && (
        <View style={styles.content}>
          <Text variant="headlineMedium">{routine.name}</Text>
          <View style={[styles.detail, styles.timeRow]}>
            <Icon source="alarm" size={16} color={paperTheme.colors.onSurfaceVariant} />
            <Text variant="bodyMedium" style={styles.timeText}>
              {formatTime(routine.time)} · {routine.recurrenceLabel}
            </Text>
          </View>
          <Text variant="bodyMedium" style={styles.detail}>
            {routine.tasks.length} {taskLabel} · {totalMinutes} min total
          </Text>
          <View style={styles.taskList}>
            {routine.tasks.map((task) => (
              <View key={task.id} style={styles.taskRow}>
                <Text variant="titleMedium">{task.name}</Text>
                <Text variant="bodySmall" style={styles.detail}>
                  {task.durationMinutes} min
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
  },
  detail: {
    marginTop: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  timeText: {
    marginLeft: 4,
  },
  taskList: {
    marginTop: 16,
  },
  taskRow: {
    paddingVertical: 8,
  },
});
