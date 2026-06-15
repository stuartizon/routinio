import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { Appbar, Button, Dialog, Divider, FAB, HelperText, Icon, IconButton, Portal, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TaskRow } from '../../components/TaskRow';
import { getDisplayIndex } from '../../utils/dragReorder';
import { formatDuration, formatTime } from '../../utils/time';
import { useRoutinesContext } from '../../contexts/RoutinesContext';

export default function RoutineDetail() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines, moveTask, renameRoutine, deleteRoutine } = useRoutinesContext();
  const routine = routines.find((candidate) => candidate.id === id);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const isNameDraftEmpty = nameDraft.trim().length === 0;
  const [dragIndices, setDragIndices] = useState<{ from: number; to: number } | null>(null);
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);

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
    if (isDeleteDialogVisible) {
      setIsDeleteDialogVisible(false);
      return;
    }
    if (isEditingName) {
      if (isNameDraftEmpty) {
        setIsEditingName(false);
      } else {
        commitNameEdit();
      }
    }
    router.back();
  }

  function handleDelete() {
    if (!routine) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    deleteRoutine(routine.id);
    setIsDeleteDialogVisible(false);
    router.back();
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  });

  function handleAddTask() {
    if (!routine) {
      return;
    }
    router.push(`/routine/${routine.id}/task/new`);
  }

  const deleteRoutineButton = (
    <Button
      mode="outlined"
      textColor={paperTheme.colors.error}
      buttonColor={paperTheme.colors.surface}
      style={[styles.deleteButton, { borderColor: paperTheme.colors.error }]}
      onPress={() => setIsDeleteDialogVisible(true)}
    >
      Delete routine
    </Button>
  );

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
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
            {routine.tasks.length > 0 && (
              <>
                <Text
                  variant="bodyMedium"
                  style={[styles.summaryText, { color: paperTheme.colors.onSurfaceVariant }]}
                >
                  {`${routine.tasks.length} ${taskLabel} · ${formatDuration(totalMinutes)} total`}
                </Text>
                <Divider style={styles.summaryDivider} />
              </>
            )}
          </View>
          {routine.tasks.length === 0 ? (
            <View style={[styles.emptyState, { marginBottom: insets.bottom }]}>
              <Icon source="clipboard-text-outline" size={48} color={paperTheme.colors.onSurfaceVariant} />
              <Text
                variant="titleMedium"
                style={[styles.emptyStateTitle, { color: paperTheme.colors.onSurfaceVariant }]}
              >
                No tasks yet
              </Text>
              <Text
                variant="bodyMedium"
                style={[styles.emptyStateHint, { color: paperTheme.colors.onSurfaceVariant }]}
              >
                Tap the + button to add a task to this routine.
              </Text>
              {deleteRoutineButton}
            </View>
          ) : (
            <DraggableFlatList
              data={routine.tasks}
              keyExtractor={(task) => task.id}
              containerStyle={[styles.taskListContainer, { marginBottom: insets.bottom }]}
              style={styles.taskList}
              contentContainerStyle={styles.taskListContent}
              renderItem={({ item, getIndex, drag, isActive }) => {
                const index = getIndex();
                const lastIndex = routine.tasks.length - 1;

                let isFirst = index === 0;
                let isLast = index === lastIndex;

                if (isActive) {
                  isFirst = false;
                  isLast = false;
                } else if (dragIndices && index !== undefined) {
                  const displayIndex = getDisplayIndex(index, dragIndices.from, dragIndices.to);
                  isFirst = displayIndex === 0;
                  isLast = displayIndex === lastIndex;
                }

                return (
                  <TaskRow
                    task={item}
                    onPress={() => router.push(`/routine/${routine.id}/task/${item.id}`)}
                    onDrag={drag}
                    isActive={isActive}
                    isFirst={isFirst}
                    isLast={isLast}
                    onMoveUp={() => index !== undefined && moveTask(routine.id, index, index - 1)}
                    onMoveDown={() => index !== undefined && moveTask(routine.id, index, index + 1)}
                  />
                );
              }}
              onDragBegin={(index) => setDragIndices({ from: index, to: index })}
              onPlaceholderIndexChange={(to) => setDragIndices((current) => (current ? { ...current, to } : current))}
              onDragEnd={({ from, to }) => {
                moveTask(routine.id, from, to);
                setDragIndices(null);
              }}
              animationConfig={{ stiffness: 400 }}
              ListFooterComponent={deleteRoutineButton}
            />
          )}
          <FAB
            icon="plus"
            accessibilityLabel="Add task"
            style={[styles.fab, { bottom: 16 + insets.bottom }]}
            onPress={handleAddTask}
          />
        </View>
      )}
      <Portal>
        <Dialog visible={isDeleteDialogVisible} onDismiss={() => setIsDeleteDialogVisible(false)}>
          <Dialog.Title>Delete this routine?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">This will also remove all of its tasks.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsDeleteDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleDelete} textColor={paperTheme.colors.error}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  emptyState: {
    flex: 1,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    marginTop: 12,
  },
  emptyStateHint: {
    marginTop: 4,
    textAlign: 'center',
  },
  taskListContainer: {
    flex: 1,
    marginTop: 16,
  },
  taskList: {
    flex: 1,
  },
  taskListContent: {
    // Ends the last task halfway up the FAB (16dp FAB margin + half of its
    // 56dp height), so the FAB visually overlaps it rather than sitting
    // flush against its bottom edge.
    paddingBottom: 44,
  },
  fab: {
    position: 'absolute',
    right: 24,
  },
  deleteButton: {
    alignSelf: 'center',
    marginTop: 16,
  },
});
