import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Appbar, Button, Dialog, Divider, FAB, IconButton, Portal, Snackbar, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EditableTitle } from '../../components/EditableTitle';
import { EmptyTaskList } from '../../components/EmptyTaskList';
import { TaskRow } from '../../components/TaskRow';
import { TimeFrequencyRow } from '../../components/TimeFrequencyRow';
import { getDisplayIndex } from '../../utils/dragReorder';
import { formatDuration } from '../../utils/time';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../hooks/useNavigationBarColor';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';

export default function RoutineDetail() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines, moveTask, renameRoutine, updateRoutineSchedule, deleteRoutine } = useRoutinesContext();
  const notificationPermission = useNotificationPermission();
  const routine = routines.find((candidate) => candidate.id === id);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const isNameDraftEmpty = nameDraft.trim().length === 0;
  const [dragIndices, setDragIndices] = useState<{ from: number; to: number } | null>(null);
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);
  const [isTimeSheetOpen, setIsTimeSheetOpen] = useState(false);
  const [isFrequencySheetOpen, setIsFrequencySheetOpen] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  useNavigationBarColor((isTimeSheetOpen || isFrequencySheetOpen) ? paperTheme.colors.surface : paperTheme.colors.background);

  const totalSeconds = routine?.tasks.reduce((total, task) => total + task.durationSeconds, 0) ?? 0;
  const taskLabel = routine?.tasks.length === 1 ? 'task' : 'tasks';
  const hasTasks = (routine?.tasks.length ?? 0) > 0;

  const playScale = useSharedValue(1);
  const playAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playScale.value }],
  }));

  function handlePlayPressIn() {
    if (!hasTasks) return;
    playScale.value = withTiming(1.5, { duration: 200, easing: Easing.out(Easing.cubic) });
  }

  function handlePlayPressOut() {
    if (!hasTasks) return;
    playScale.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) });
  }

  function handlePlayPress() {
    if (!hasTasks) {
      setSnackbarVisible(true);
    } else if (routine) {
      router.push(`/routine/${routine.id}/run`);
    }
  }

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
    if (isTimeSheetOpen) {
      setIsTimeSheetOpen(false);
      return;
    }
    if (isFrequencySheetOpen) {
      setIsFrequencySheetOpen(false);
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
          <EditableTitle
            value={routine.name}
            isEditing={isEditingName}
            draft={nameDraft}
            onChangeDraft={setNameDraft}
            onStartEditing={startEditingName}
            onCommit={commitNameEdit}
            showError={isEditingName && isNameDraftEmpty}
            placeholder="e.g. Morning routine"
            errorMessage="Routine name can't be empty"
            accessibilityLabel="Routine name"
            editAccessibilityLabel="Edit routine name"
          />
          <View style={styles.scheduleRow}>
            <View style={styles.scheduleRowChips}>
              <TimeFrequencyRow
                time={routine.time}
                frequency={routine.frequency}
                notificationMode={routine.notificationMode}
                notificationPermission={notificationPermission}
                onChangeNotificationMode={(notificationMode) => {
                  updateRoutineSchedule(routine.id, { notificationMode });
                  setIsTimeSheetOpen(false);
                  setIsFrequencySheetOpen(false);
                }}
                onChangeTime={(time) => updateRoutineSchedule(routine.id, { time })}
                onChangeFrequency={(frequency) => updateRoutineSchedule(routine.id, { frequency })}
                isTimeOpen={isTimeSheetOpen}
                onTimeOpen={() => setIsTimeSheetOpen(true)}
                onTimeClose={() => setIsTimeSheetOpen(false)}
                isFrequencyOpen={isFrequencySheetOpen}
                onFrequencyOpen={() => setIsFrequencySheetOpen(true)}
                onFrequencyClose={() => setIsFrequencySheetOpen(false)}
              />
            </View>
            <Animated.View style={playAnimatedStyle}>
              <IconButton
                icon="play"
                size={28}
                mode="contained"
                accessibilityLabel={`Start ${routine.name}`}
                iconColor={hasTasks ? paperTheme.colors.primary : paperTheme.colors.onSurfaceDisabled}
                containerColor={hasTasks ? '#E3F2FD' : paperTheme.colors.surfaceDisabled}
                style={[
                  styles.playButton,
                  hasTasks && { borderWidth: 1, borderColor: paperTheme.colors.primaryContainer },
                ]}
                onPress={handlePlayPress}
                onPressIn={handlePlayPressIn}
                onPressOut={handlePlayPressOut}
              />
            </Animated.View>
          </View>
          <View style={styles.summaryRow}>
            <Divider style={styles.summaryDivider} />
            {routine.tasks.length > 0 && (
              <>
                <Text
                  variant="bodyMedium"
                  style={[styles.summaryText, { color: paperTheme.colors.onSurfaceVariant }]}
                >
                  {`${routine.tasks.length} ${taskLabel} · ${formatDuration(totalSeconds)} total`}
                </Text>
                <Divider style={styles.summaryDivider} />
              </>
            )}
          </View>
          {routine.tasks.length === 0 ? (
            <View style={StyleSheet.absoluteFillObject}>
              <EmptyTaskList style={{ marginBottom: insets.bottom }}>
                {deleteRoutineButton}
              </EmptyTaskList>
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
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        Add tasks to this routine first
      </Snackbar>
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
  detail: {
    marginTop: 2,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  scheduleRowChips: {
    flex: 1,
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
    marginTop: 24,
  },
  playButton: {
    borderRadius: 8,
  },
});
