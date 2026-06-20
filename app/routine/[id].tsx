import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { NestableScrollContainer } from 'react-native-draggable-flatlist';
import { Appbar, Button, Dialog, FAB, Portal, Snackbar, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RoutineTaskList } from '../../components/RoutineTaskList';
import { ScheduleSummary } from '../../components/ScheduleSummary';
import { TimeFrequencyRow } from '../../components/TimeFrequencyRow';
import { FAB_BOTTOM_MARGIN, FAB_CLEARANCE, LIST_BOTTOM_BREATHING_ROOM } from '../../constants/routineLayout';
import { getRoutineDisplayName } from '../../utils/routineDisplayName';
import { areRoutinesEqual } from '../../utils/routineEquality';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../hooks/useNavigationBarColor';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';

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
 * keep the context draft in sync for the dirty-check and save. The summary
 * line and task list themselves (including drag/accessible reorder) are
 * the shared `RoutineTaskList` component — rendered once, unconditionally,
 * across the view/edit mode toggle (with a varying `editable` prop derived
 * from `mode`), so the same `TaskRow` instances persist across the mode
 * switch rather than remounting, which is what lets `TaskRow`'s internal
 * animations (drag handle fade, edit/delete control fade, content reflow)
 * play smoothly instead of popping — see
 * docs/adr/0011-unified-task-list-for-view-and-edit-modes.md. `RoutineTaskList`
 * is also reused, as its own separate instance, by the create-routine
 * screen (`app/routine/new.tsx`) — see
 * docs/adr/0016-create-routine-uses-the-edit-draft-session.md. The whole
 * screen (title, schedule row, and `RoutineTaskList`) is one
 * `NestableScrollContainer` — see
 * docs/adr/0014-single-page-scroll-for-routine-detail.md for why: a
 * `DraggableFlatList` bounded to its own bounded-height card needed manual
 * height measurement to shrink-wrap a short task list, and even then a
 * long list's card got clipped at an arbitrary, often mid-row, point with
 * no rounded edge to show for it. Letting the whole page scroll means the
 * task list (in either mode) just renders at its natural height.
 * `contentBottomPadding` is added below the whole page's content (breathing
 * room plus `FAB_CLEARANCE`, in both modes) so the FAB doesn't sit flush
 * against the last task row once scrolled all the way down. A single `FAB`
 * (rendered once, unconditionally, whenever `routine` is loaded) serves
 * both modes rather than two separately-mounted FABs — in view mode it
 * shows a play icon and calls `handlePlayPress` (replacing the inline play
 * chip the schedule row used to carry — see
 * docs/adr/0015-unified-run-add-fab.md, which also reverses ADR 0010's "no
 * FAB in view mode" call); in edit mode it shows a plus icon and calls
 * `handleAddTask`. Keeping it one element that's never unmounted, rather
 * than conditionally rendering a different FAB per mode, is what lets
 * Paper's `FAB` cross-fade the icon (its default `animated` behavior)
 * instead of the icon popping when `mode` flips. When showing the
 * disabled-looking grey treatment (view mode, no tasks), `mode="flat"` also
 * drops the FAB's elevation shadow — left at the default `elevated`, the
 * shadow showed through as a stray grey square behind the muted icon/fill,
 * since Material's drop shadow assumes a raised, non-muted surface.
 * Deleting a task (the per-row delete control, edit mode only) shows its
 * own confirmation dialog keyed by `taskPendingDeleteId` — the id of the
 * task pending confirmation, or `null` when no dialog is open — and on
 * confirm calls `deleteDraftTask`, mutating only the draft like every other
 * edit-mode change; it's separate from `isDeleteDialogVisible`, which
 * confirms deleting the whole routine. This dialog (and the state it's
 * keyed by) stays here rather than inside `RoutineTaskList` because
 * `handleBack` needs to dismiss it before any other back-handling step.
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
    saveRoutineDraft();
    setIsDiscardDialogVisible(false);
    router.back();
  }

  function handleSavePress() {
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
                placeholder="e.g. Morning routine"
                placeholderTextColor={paperTheme.colors.outline}
                autoFocus
                accessibilityLabel="Routine name"
                style={styles.nameInput}
                contentStyle={paperTheme.fonts.headlineMedium}
              />
            ) : (
              <Text variant="headlineMedium" numberOfLines={1}>
                {getRoutineDisplayName(routine)}
              </Text>
            )}
          </View>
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
          <RoutineTaskList
            tasks={displayTasks}
            editable={mode === 'edit'}
            emptyHint={mode === 'edit' ? 'Tap the + button to add a task.' : 'Edit this routine to add tasks.'}
            onEditTask={(taskId) => router.push(`/routine/${routine.id}/task/${taskId}`)}
            onMoveTask={moveDraftTask}
            onRequestDeleteTask={(taskId) => setTaskPendingDeleteId(taskId)}
          />
        </NestableScrollContainer>
      )}
      {routine && (
        <FAB
          icon={mode === 'edit' ? 'plus' : 'play'}
          accessibilityLabel={mode === 'edit' ? 'Add task' : `Start ${getRoutineDisplayName(routine)}`}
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
            <Button onPress={handleSaveAndExit}>Save</Button>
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
