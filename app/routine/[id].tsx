import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, FlatList, StyleSheet, View } from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { Appbar, Button, Dialog, Divider, FAB, HelperText, Icon, Portal, Snackbar, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccentChip } from '../../components/AccentChip';
import { EmptyTaskList } from '../../components/EmptyTaskList';
import { ScheduleSummary } from '../../components/ScheduleSummary';
import { TaskRow } from '../../components/TaskRow';
import { TimeFrequencyRow } from '../../components/TimeFrequencyRow';
import { getDisplayIndex } from '../../utils/dragReorder';
import { formatDuration } from '../../utils/time';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../hooks/useNavigationBarColor';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';

/**
 * Routine detail screen: a single route with a `mode` of `'view'`
 * (read-only: schedule summary, task list, play button, plus appbar actions
 * to enter edit mode or delete the routine) or `'edit'` (rename, schedule
 * editing, drag/accessible reorder, add/delete task, delete routine) —
 * switched in-place via the appbar pencil action rather than navigating to a
 * separate route, following the same pattern as the run screen (see
 * docs/adr/0009-run-screen-single-route-in-place-phases.md and
 * docs/adr/0010-routine-view-edit-split.md). Routine deletion shares one
 * confirmation dialog (`isDeleteDialogVisible`) reachable from either mode —
 * the view-mode appbar delete action and the edit-mode "Delete routine"
 * button both just open it. Back navigation steps out of edit mode before
 * leaving the screen, the same way it already closes open dialogs/sheets
 * before leaving. Tapping a task navigates to that
 * task's own edit screen in both modes — editing a single task isn't
 * considered part of editing the routine's structure. Edits to
 * name/schedule are saved immediately via `useRoutinesContext()` — there's
 * no separate "draft" state here like on the create-routine screen, since
 * editing an existing routine commits each field as it's changed. The name
 * field is a plain `TextInput` bound to `nameDraft` (no separate
 * view/pencil toggle like `EditableTitle` uses elsewhere) since the whole
 * screen is already in an explicit edit mode by the time it's shown;
 * `commitNameEdit` runs on blur/submit and again when leaving edit mode.
 * `dragIndices` tracks where a task currently being dragged would land,
 * purely to preview rounded-corner placement (`getDisplayIndex`) on the
 * first/last row during the gesture. The task list (in either mode) is
 * wrapped in a `Surface` purely for its elevation/shadow, matching
 * `RoutineCard`'s treatment — its `backgroundColor` is set to match the
 * screen background rather than relying on overflow clipping, since the
 * rounded card look already comes from each `TaskRow`'s own first/last
 * corner rounding.
 */
export default function RoutineDetail() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines, moveTask, renameRoutine, updateRoutineSchedule, deleteRoutine } = useRoutinesContext();
  const notificationPermission = useNotificationPermission();
  const routine = routines.find((candidate) => candidate.id === id);

  const [mode, setMode] = useState<'view' | 'edit'>('view');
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

  function handlePlayPress() {
    if (!hasTasks) {
      setSnackbarVisible(true);
    } else if (routine) {
      router.push(`/routine/${routine.id}/run`);
    }
  }

  function handleEditPress() {
    if (!routine) {
      return;
    }
    setNameDraft(routine.name);
    setMode('edit');
  }

  function commitNameEdit() {
    if (!routine || isNameDraftEmpty) {
      return;
    }
    renameRoutine(routine.id, nameDraft);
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
    if (mode === 'edit') {
      commitNameEdit();
      setMode('view');
      return;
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
        <Appbar.Content title="" />
        {mode === 'view' && (
          <>
            <Appbar.Action icon="pencil" accessibilityLabel="Edit routine" rippleColor="transparent" onPress={handleEditPress} />
            <Appbar.Action icon="delete" accessibilityLabel="Delete routine" rippleColor="transparent" onPress={() => setIsDeleteDialogVisible(true)} />
          </>
        )}
      </Appbar.Header>
      {routine && (
        <View style={styles.content}>
          {mode === 'edit' ? (
            <>
              <TextInput
                mode="flat"
                dense
                value={nameDraft}
                onChangeText={setNameDraft}
                onSubmitEditing={commitNameEdit}
                onBlur={commitNameEdit}
                error={isNameDraftEmpty}
                placeholder="e.g. Morning routine"
                placeholderTextColor={paperTheme.colors.outline}
                accessibilityLabel="Routine name"
                style={styles.nameInput}
                contentStyle={paperTheme.fonts.headlineMedium}
              />
              {isNameDraftEmpty && (
                <HelperText type="error" visible>
                  {"Routine name can't be empty"}
                </HelperText>
              )}
            </>
          ) : (
            <Text variant="headlineMedium" style={styles.nameText} numberOfLines={1}>
              {routine.name}
            </Text>
          )}
          {mode === 'edit' ? (
            <View style={styles.scheduleRow}>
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
          ) : (
            <View style={styles.scheduleRow}>
              <View style={styles.scheduleRowSummary}>
                <ScheduleSummary
                  time={routine.time}
                  frequency={routine.frequency}
                  notificationMode={routine.notificationMode}
                />
              </View>
              <AccentChip
                square
                accessibilityLabel={`Start ${routine.name}`}
                onPress={handlePlayPress}
                style={
                  !hasTasks && {
                    backgroundColor: paperTheme.colors.surfaceDisabled,
                    borderColor: paperTheme.colors.surfaceDisabled,
                  }
                }
              >
                <Icon
                  source="play"
                  size={28}
                  color={hasTasks ? paperTheme.colors.primary : paperTheme.colors.onSurfaceDisabled}
                />
              </AccentChip>
            </View>
          )}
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
              <EmptyTaskList
                hint={mode === 'edit' ? undefined : 'Edit this routine to add tasks.'}
                style={{ marginBottom: insets.bottom }}
              >
                {mode === 'edit' && deleteRoutineButton}
              </EmptyTaskList>
            </View>
          ) : mode === 'edit' ? (
            <Surface
              elevation={1}
              style={[styles.taskListSurface, { backgroundColor: paperTheme.colors.background, marginBottom: insets.bottom }]}
            >
              <DraggableFlatList
                data={routine.tasks}
                keyExtractor={(task) => task.id}
                containerStyle={styles.taskListContainer}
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
            </Surface>
          ) : (
            <Surface elevation={1} style={[styles.taskListSurface, { backgroundColor: paperTheme.colors.background }]}>
              <FlatList
                data={routine.tasks}
                keyExtractor={(task) => task.id}
                style={styles.taskList}
                contentContainerStyle={[styles.taskListContent, { paddingBottom: insets.bottom }]}
                renderItem={({ item, index }) => (
                  <TaskRow
                    task={item}
                    editable={false}
                    onPress={() => router.push(`/routine/${routine.id}/task/${item.id}`)}
                    isFirst={index === 0}
                    isLast={index === routine.tasks.length - 1}
                  />
                )}
              />
            </Surface>
          )}
          {mode === 'edit' && (
            <FAB
              icon="plus"
              accessibilityLabel="Add task"
              style={[styles.fab, { bottom: 16 + insets.bottom }]}
              onPress={handleAddTask}
            />
          )}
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
        Edit this routine to add tasks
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
  nameText: {
    marginTop: 8,
  },
  nameInput: {
    marginTop: 8,
    height: 40,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  scheduleRowSummary: {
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
  taskListSurface: {
    flex: 1,
    marginTop: 16,
    borderRadius: 28,
  },
  taskListContainer: {
    flex: 1,
  },
  taskList: {
    flex: 1,
  },
  taskListContent: {
    // Ends the last task halfway up the FAB (16dp FAB margin + half of its
    // 56dp height), so the FAB visually overlaps it rather than sitting
    // flush against its bottom edge. View mode has no FAB but the same
    // padding is harmless there.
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
});
