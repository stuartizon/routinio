import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { Appbar, Divider, HelperText, Icon, IconButton, Text, TextInput, useTheme } from 'react-native-paper';

import { EditTaskDialog } from '../../components/EditTaskDialog';
import { TaskRow } from '../../components/TaskRow';
import { formatDuration, formatTime } from '../../utils/time';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import type { Task } from '../../types/routine';

export default function RoutineDetail() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines, moveTask, renameRoutine, updateTask } = useRoutinesContext();
  const routine = routines.find((candidate) => candidate.id === id);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const isNameDraftEmpty = nameDraft.trim().length === 0;

  const totalMinutes = routine?.tasks.reduce((total, task) => total + task.durationMinutes, 0) ?? 0;
  const taskLabel = routine?.tasks.length === 1 ? 'task' : 'tasks';

  function startEditingName() {
    if (!routine) {
      return;
    }
    setNameDraft(routine.name);
    setIsEditingName(true);
  }

  function commitNameEdit() {
    if (!routine || isNameDraftEmpty) {
      return;
    }
    renameRoutine(routine.id, nameDraft);
    setIsEditingName(false);
  }

  function handleBack() {
    if (isEditingName) {
      if (isNameDraftEmpty) {
        setIsEditingName(false);
      } else {
        commitNameEdit();
      }
    }
    router.back();
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  });

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} />
      </Appbar.Header>
      {routine && (
        <View style={styles.content}>
          <View style={styles.nameRow}>
            {isEditingName ? (
              <TextInput
                mode="flat"
                dense
                value={nameDraft}
                onChangeText={setNameDraft}
                onSubmitEditing={commitNameEdit}
                onBlur={commitNameEdit}
                error={isNameDraftEmpty}
                autoFocus
                accessibilityLabel="Routine name"
                style={styles.nameInput}
                contentStyle={paperTheme.fonts.headlineMedium}
              />
            ) : (
              <>
                <Text variant="headlineMedium" style={styles.nameText} numberOfLines={1}>
                  {routine.name}
                </Text>
                <IconButton
                  icon="pencil"
                  iconColor={paperTheme.colors.outline}
                  accessibilityLabel="Edit routine name"
                  onPress={startEditingName}
                />
              </>
            )}
          </View>
          {isEditingName && isNameDraftEmpty && (
            <HelperText type="error" visible>
              Routine name can&apos;t be empty
            </HelperText>
          )}
          <View style={[styles.detail, styles.timeRow]}>
            <Icon source="alarm" size={16} color={paperTheme.colors.onSurfaceVariant} />
            <Text variant="bodyMedium" style={styles.timeText}>
              {formatTime(routine.time)} · {routine.recurrenceLabel}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Divider style={styles.summaryDivider} />
            <Text
              variant="bodyMedium"
              style={[styles.summaryText, { color: paperTheme.colors.onSurfaceVariant }]}
            >
              {routine.tasks.length} {taskLabel} · {formatDuration(totalMinutes)} total
            </Text>
            <Divider style={styles.summaryDivider} />
          </View>
          <DraggableFlatList
            data={routine.tasks}
            keyExtractor={(task) => task.id}
            containerStyle={styles.taskListContainer}
            style={[styles.taskList, { backgroundColor: paperTheme.colors.surface }]}
            renderItem={({ item, getIndex, drag, isActive }) => {
              const index = getIndex();

              return (
                <TaskRow
                  task={item}
                  onPress={() => setEditingTask(item)}
                  onDrag={drag}
                  isActive={isActive}
                  isFirst={index === 0}
                  isLast={index === routine.tasks.length - 1}
                  onMoveUp={() => index !== undefined && moveTask(routine.id, index, index - 1)}
                  onMoveDown={() => index !== undefined && moveTask(routine.id, index, index + 1)}
                />
              );
            }}
            onDragEnd={({ from, to }) => moveTask(routine.id, from, to)}
            animationConfig={{ stiffness: 400 }}
          />
          <EditTaskDialog
            visible={editingTask !== null}
            task={editingTask}
            onDismiss={() => setEditingTask(null)}
            onSave={(updates) => {
              if (editingTask) {
                updateTask(routine.id, editingTask.id, updates);
              }
              setEditingTask(null);
            }}
          />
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
    flex: 1,
    paddingHorizontal: 16,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    overflow: 'hidden',
  },
  nameText: {
    flex: 1,
  },
  nameInput: {
    flex: 1,
    height: 40,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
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
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  summaryDivider: {
    flex: 1,
  },
  summaryText: {
    marginHorizontal: 12,
  },
  taskListContainer: {
    marginTop: 16,
  },
  taskList: {
    borderRadius: 28,
  },
});
