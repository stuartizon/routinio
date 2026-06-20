import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { NestableDraggableFlatList, NestableScrollContainer } from 'react-native-draggable-flatlist';
import { Appbar, Button, Dialog, Divider, FAB, HelperText, Portal, Snackbar, Surface, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyTaskList } from '../../components/EmptyTaskList';
import { ScheduleSummary } from '../../components/ScheduleSummary';
import { TaskRow } from '../../components/TaskRow';
import { TimeFrequencyRow } from '../../components/TimeFrequencyRow';
import { getDisplayIndex } from '../../utils/dragReorder';
import { areRoutinesEqual } from '../../utils/routineEquality';
import { formatDuration } from '../../utils/time';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../hooks/useNavigationBarColor';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';

// Vertical breathing room left below the page's scrollable content, before
// the further reserve for the run/add-task FAB.
const LIST_BOTTOM_BREATHING_ROOM = 24;
// Extra space reserved below the page's content, on top of
// `LIST_BOTTOM_BREATHING_ROOM`, so the FAB doesn't sit flush against the
// last task row once scrolled to the end. Deliberately less than the FAB's
// own footprint (size + margin) — a partial overlap reads fine, and a full
// clearance reserve was visibly more empty space than this needed. Reserved
// in both modes now that a FAB (run or add-task) is always present.
const FAB_CLEARANCE = 36;
// The FAB's own margin from the screen edge (see `fab` style below).
const FAB_BOTTOM_MARGIN = 16;

/**
 * Routine detail screen: a single route with a `mode` of `'view'`
 * (read-only: schedule summary, task list, play button, plus appbar actions
 * to enter edit mode or delete the routine) or `'edit'` (rename, schedule
 * editing, drag/accessible reorder, add/delete task) — switched in-place
 * via the appbar pencil action rather than navigating to a separate route,
 * following the same pattern as the run screen (see
 * docs/adr/0009-run-screen-single-route-in-place-phases.md and
 * docs/adr/0010-routine-view-edit-split.md). Deleting the routine itself is
 * only available from view mode, via the appbar delete action and its
 * confirmation dialog (`isDeleteDialogVisible`) — not from edit mode, to
 * keep "editing the routine's structure" and "removing the routine"
 * separate actions. Back navigation (appbar back action or hardware back)
 * from edit mode leaves the screen entirely, navigating back to whatever
 * pushed it (the home screen) rather than dropping into view mode first —
 * resolving the discard dialog when one is shown, same as it already closes
 * open dialogs/sheets before leaving. Only the appbar Save action (the
 * checkmark) returns to view mode in place, since that's a save while
 * staying on the routine rather than backing out of editing it. Tapping a
 * task row itself never navigates, in either mode — only its per-row edit
 * control (edit mode only) navigates to that task's own edit screen.
 * Entering edit mode calls `beginRoutineDraft()`, which
 * clones the routine into `draftRoutine` on `useRoutinesContext()`; every
 * field/task change in edit mode (rename, schedule, reorder, and — via the
 * task screens — add/edit/delete) mutates only that draft, never the
 * persisted routine, until the appbar Save action calls `saveRoutineDraft()`
 * (see docs/adr/0012-routine-edit-mode-draft-session.md). Backing out of
 * edit mode only shows the Cancel/Discard/Save confirmation dialog
 * (`isDiscardDialogVisible`) when `areRoutinesEqual` finds the draft
 * actually differs from the original — an unchanged draft is discarded
 * (a no-op) and the screen navigates back silently. The dialog's own
 * Discard/Save actions (`handleDiscardAndExit`/`handleSaveAndExit`) resolve
 * a back attempt, so both navigate back afterwards too, unlike the appbar
 * Save action's `handleSavePress`. The name field is a plain
 * `TextInput` bound to local `nameDraft` state (no separate view/pencil
 * toggle like `EditableTitle` uses elsewhere, since the whole screen is
 * already in an explicit edit mode by the time it's shown) rather than
 * `draftRoutine.name` directly, purely so it stays a normal controlled
 * input while typing; every keystroke also calls `renameDraftRoutine` to
 * keep the context draft in sync for the dirty-check and save. `dragIndices`
 * tracks where a task currently being dragged would land, purely to
 * preview rounded-corner placement
 * (`getDisplayIndex`) on the first/last row during the gesture. Both modes
 * render the same `NestableDraggableFlatList` (see
 * docs/adr/0011-unified-task-list-for-view-and-edit-modes.md) — `renderItem`
 * derives an `editable` flag from `mode` and only wires up
 * `onEdit`/`onDrag`/`onMoveUp`/`onMoveDown`/`onDelete` when it's true, so
 * navigating to a task's edit screen, dragging, and deleting can only ever
 * be initiated from edit mode even though the list type doesn't change.
 * Sharing one list also means the same `TaskRow` instances persist across
 * the mode switch, which is what lets `TaskRow`'s internal animations (drag
 * handle fade, edit/delete control fade, content reflow) play smoothly
 * instead of popping. The whole screen (title, schedule row, summary, and
 * the task list) is one `NestableScrollContainer`, with the task list
 * itself a `NestableDraggableFlatList` rather than a self-scrolling
 * `DraggableFlatList` — see docs/adr/0014-single-page-scroll-for-routine-detail.md
 * for why: a `DraggableFlatList` bounded to its own bounded-height card
 * needed manual height measurement to shrink-wrap a short task list, and
 * even then a long list's card got clipped at an arbitrary, often mid-row,
 * point with no rounded edge to show for it. Letting the whole page scroll
 * means the task list (in either mode) just renders at its natural height —
 * wrapped in a `Surface` purely for its elevation/shadow, matching
 * `RoutineCard`'s treatment, with `backgroundColor` set to match the screen
 * background rather than relying on overflow clipping, since the rounded
 * card look already comes from each `TaskRow`'s own first/last corner
 * rounding — and there is no longer a viewport boundary for it to be
 * clipped against. `contentBottomPadding` is added below the whole page's
 * content (breathing room plus `FAB_CLEARANCE`, in both modes) so the FAB
 * doesn't sit flush against the last task row once scrolled all the way
 * down. A single `FAB` (rendered once, unconditionally, whenever `routine`
 * is loaded) serves both modes rather than two separately-mounted FABs —
 * in view mode it shows a play icon and calls `handlePlayPress` (replacing
 * the inline play chip the schedule row used to carry — see
 * docs/adr/0015-unified-run-add-fab.md, which also reverses ADR 0010's "no
 * FAB in view mode" call); in edit mode it shows a plus icon and calls
 * `handleAddTask`. Keeping it one element that's never unmounted, rather
 * than conditionally rendering a different FAB per mode, is what lets
 * Paper's `FAB` cross-fade the icon (its default `animated` behavior)
 * instead of the icon popping when `mode` flips. When showing the
 * disabled-looking grey treatment (view mode, no tasks), `mode="flat"` also
 * drops the FAB's elevation shadow — left at the default `elevated`, the
 * shadow showed through as a stray grey square behind the muted icon/fill,
 * since Material's drop shadow assumes a raised, non-muted surface. Deleting a
 * task (the per-row delete control,
 * edit mode only) shows its own confirmation dialog keyed by
 * `taskPendingDeleteId` — the id of the task pending confirmation, or
 * `null` when no dialog is open — and on confirm calls `deleteDraftTask`,
 * mutating only the draft like every other edit-mode change; it's separate
 * from `isDeleteDialogVisible`, which confirms deleting the whole routine.
 */
export default function RoutineDetail() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    routines,
    deleteRoutine,
    draftRoutine,
    beginRoutineDraft,
    discardRoutineDraft,
    saveRoutineDraft,
    renameDraftRoutine,
    updateDraftRoutineSchedule,
    moveDraftTask,
    deleteDraftTask,
  } = useRoutinesContext();
  const notificationPermission = useNotificationPermission();
  const routine = routines.find((candidate) => candidate.id === id);

  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const [nameDraft, setNameDraft] = useState('');
  const isNameDraftEmpty = nameDraft.trim().length === 0;
  const [dragIndices, setDragIndices] = useState<{ from: number; to: number } | null>(null);
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);
  const [isDiscardDialogVisible, setIsDiscardDialogVisible] = useState(false);
  const [taskPendingDeleteId, setTaskPendingDeleteId] = useState<string | null>(null);
  const [isTimeSheetOpen, setIsTimeSheetOpen] = useState(false);
  const [isFrequencySheetOpen, setIsFrequencySheetOpen] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  // Reserved below the page's whole scrollable content — breathing room
  // plus `FAB_CLEARANCE`, in both modes, so the FAB doesn't sit flush
  // against the last task row even once scrolled to the end.
  const contentBottomPadding = FAB_CLEARANCE + LIST_BOTTOM_BREATHING_ROOM + insets.bottom;
  useNavigationBarColor((isTimeSheetOpen || isFrequencySheetOpen) ? paperTheme.colors.surface : paperTheme.colors.background);

  const displayTasks = mode === 'edit' ? (draftRoutine?.tasks ?? routine?.tasks ?? []) : (routine?.tasks ?? []);
  const totalSeconds = displayTasks.reduce((total, task) => total + task.durationSeconds, 0);
  const taskLabel = displayTasks.length === 1 ? 'task' : 'tasks';
  const hasTasks = displayTasks.length > 0;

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
    beginRoutineDraft(routine.id);
    setNameDraft(routine.name);
    setMode('edit');
  }

  function handleChangeName(text: string) {
    setNameDraft(text);
    renameDraftRoutine(text);
  }

  function handleDiscardAndExit() {
    discardRoutineDraft();
    setIsDiscardDialogVisible(false);
    router.back();
  }

  function handleSaveAndExit() {
    if (isNameDraftEmpty) {
      return;
    }
    saveRoutineDraft();
    setIsDiscardDialogVisible(false);
    router.back();
  }

  function handleSavePress() {
    if (isNameDraftEmpty) {
      return;
    }
    saveRoutineDraft();
    setMode('view');
  }

  function handleBack() {
    if (isDeleteDialogVisible) {
      setIsDeleteDialogVisible(false);
      return;
    }
    if (taskPendingDeleteId) {
      setTaskPendingDeleteId(null);
      return;
    }
    if (isDiscardDialogVisible) {
      setIsDiscardDialogVisible(false);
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
      if (routine && draftRoutine && areRoutinesEqual(routine, draftRoutine)) {
        discardRoutineDraft();
        router.back();
      } else {
        setIsDiscardDialogVisible(true);
      }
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

  function handleConfirmDeleteTask() {
    if (!taskPendingDeleteId) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    deleteDraftTask(taskPendingDeleteId);
    setTaskPendingDeleteId(null);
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

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
        <Appbar.Content title="" />
        {mode === 'view' && (
          <>
            <Appbar.Action icon="pencil" accessibilityLabel="Edit routine" rippleColor="transparent" style={styles.appbarActionTight} onPress={handleEditPress} />
            <Appbar.Action icon="delete" accessibilityLabel="Delete routine" rippleColor="transparent" onPress={() => setIsDeleteDialogVisible(true)} />
          </>
        )}
        {mode === 'edit' && (
          <Appbar.Action
            icon="check"
            accessibilityLabel="Save routine"
            rippleColor="transparent"
            disabled={isNameDraftEmpty}
            onPress={handleSavePress}
          />
        )}
      </Appbar.Header>
      {routine && (
        <NestableScrollContainer
          style={styles.scrollContainer}
          contentContainerStyle={[styles.content, { paddingBottom: contentBottomPadding }]}
        >
          <View style={styles.titleRow}>
            {mode === 'edit' ? (
              <TextInput
                mode="flat"
                dense
                value={nameDraft}
                onChangeText={handleChangeName}
                error={isNameDraftEmpty}
                placeholder="e.g. Morning routine"
                placeholderTextColor={paperTheme.colors.outline}
                accessibilityLabel="Routine name"
                style={styles.nameInput}
                contentStyle={paperTheme.fonts.headlineMedium}
              />
            ) : (
              <Text variant="headlineMedium" numberOfLines={1}>
                {routine.name}
              </Text>
            )}
          </View>
          {mode === 'edit' && isNameDraftEmpty && (
            <HelperText type="error" visible>
              {"Routine name can't be empty"}
            </HelperText>
          )}
          {mode === 'edit' ? (
            <View style={styles.scheduleRow}>
              <TimeFrequencyRow
                time={draftRoutine?.time ?? routine.time}
                frequency={draftRoutine?.frequency ?? routine.frequency}
                notificationMode={draftRoutine?.notificationMode ?? routine.notificationMode}
                notificationPermission={notificationPermission}
                onChangeNotificationMode={(notificationMode) => {
                  updateDraftRoutineSchedule({ notificationMode });
                  setIsTimeSheetOpen(false);
                  setIsFrequencySheetOpen(false);
                }}
                onChangeTime={(time) => updateDraftRoutineSchedule({ time })}
                onChangeFrequency={(frequency) => updateDraftRoutineSchedule({ frequency })}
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
              <ScheduleSummary
                time={routine.time}
                frequency={routine.frequency}
                notificationMode={routine.notificationMode}
              />
            </View>
          )}
          <View style={styles.summaryRow}>
            <Divider style={styles.summaryDivider} />
            {displayTasks.length > 0 && (
              <>
                <Text
                  variant="bodyMedium"
                  style={[styles.summaryText, { color: paperTheme.colors.onSurfaceVariant }]}
                >
                  {`${displayTasks.length} ${taskLabel} · ${formatDuration(totalSeconds)} total`}
                </Text>
                <Divider style={styles.summaryDivider} />
              </>
            )}
          </View>
          {displayTasks.length === 0 ? (
            <EmptyTaskList
              hint={mode === 'edit' ? 'Tap the + button to add a task.' : 'Edit this routine to add tasks.'}
            />
          ) : (
            <Surface
              elevation={1}
              style={[styles.taskListSurface, { backgroundColor: paperTheme.colors.background }]}
            >
              <NestableDraggableFlatList
                data={displayTasks}
                keyExtractor={(task) => task.id}
                renderItem={({ item, getIndex, drag, isActive }) => {
                  const index = getIndex();
                  const lastIndex = displayTasks.length - 1;
                  const editable = mode === 'edit';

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
                      editable={editable}
                      onEdit={editable ? () => router.push(`/routine/${routine.id}/task/${item.id}`) : undefined}
                      onDrag={editable ? drag : undefined}
                      isActive={isActive}
                      isFirst={isFirst}
                      isLast={isLast}
                      onMoveUp={editable ? () => index !== undefined && moveDraftTask(index, index - 1) : undefined}
                      onMoveDown={editable ? () => index !== undefined && moveDraftTask(index, index + 1) : undefined}
                      onDelete={editable ? () => setTaskPendingDeleteId(item.id) : undefined}
                    />
                  );
                }}
                onDragBegin={(index) => setDragIndices({ from: index, to: index })}
                onPlaceholderIndexChange={(to) => setDragIndices((current) => (current ? { ...current, to } : current))}
                onDragEnd={({ from, to }) => {
                  moveDraftTask(from, to);
                  setDragIndices(null);
                }}
                animationConfig={{ stiffness: 400 }}
              />
            </Surface>
          )}
        </NestableScrollContainer>
      )}
      {routine && (
        <FAB
          icon={mode === 'edit' ? 'plus' : 'play'}
          accessibilityLabel={mode === 'edit' ? 'Add task' : `Start ${routine.name}`}
          mode={mode === 'view' && !hasTasks ? 'flat' : 'elevated'}
          color={mode === 'view' && !hasTasks ? paperTheme.colors.onSurfaceDisabled : undefined}
          style={[
            styles.fab,
            { bottom: FAB_BOTTOM_MARGIN + insets.bottom },
            mode === 'view' && !hasTasks && { backgroundColor: paperTheme.colors.surfaceDisabled },
          ]}
          onPress={mode === 'edit' ? handleAddTask : handlePlayPress}
        />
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
      <Portal>
        <Dialog visible={taskPendingDeleteId !== null} onDismiss={() => setTaskPendingDeleteId(null)}>
          <Dialog.Title>Delete this task?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">This will remove it from the routine.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setTaskPendingDeleteId(null)}>Cancel</Button>
            <Button onPress={handleConfirmDeleteTask} textColor={paperTheme.colors.error}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      <Portal>
        <Dialog visible={isDiscardDialogVisible} onDismiss={() => setIsDiscardDialogVisible(false)}>
          <Dialog.Title>Discard changes?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">Your changes haven&apos;t been saved.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsDiscardDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleDiscardAndExit}>Discard</Button>
            <Button onPress={handleSaveAndExit} disabled={isNameDraftEmpty}>Save</Button>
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
  scrollContainer: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
  },
  titleRow: {
    height: 48,
    marginTop: 8,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  nameInput: {
    height: 40,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    // Matches `TimeFrequencyRow`'s control `minHeight` so the row is the
    // same height in both modes — `ScheduleSummary` alone is shorter than
    // that, and without this the content below it shifted up/down by the
    // difference when toggling between view and edit mode.
    minHeight: 32,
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
    marginTop: 16,
    borderRadius: 28,
  },
  fab: {
    position: 'absolute',
    right: 24,
  },
  // Halves the default IconButton margin (6 on every side) on the side
  // facing the adjacent delete action, tightening the gap between them.
  appbarActionTight: {
    marginRight: 0,
  },
});
