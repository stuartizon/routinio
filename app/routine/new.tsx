import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { NestableScrollContainer } from 'react-native-draggable-flatlist';
import { Appbar, Button, Dialog, FAB, Portal, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RoutineTaskList } from '../../components/RoutineTaskList';
import { TimeFrequencyRow } from '../../components/TimeFrequencyRow';
import { FAB_BOTTOM_MARGIN, FAB_CLEARANCE, LIST_BOTTOM_BREATHING_ROOM } from '../../constants/routineLayout';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../hooks/useNavigationBarColor';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';

/**
 * Create-routine screen: name, schedule, and task list, built on the same
 * in-memory draft session as the routine detail screen's edit mode (see
 * docs/adr/0012-routine-edit-mode-draft-session.md and
 * docs/adr/0016-create-routine-uses-the-edit-draft-session.md) rather than
 * a separate "save instantly" flow — `beginNewRoutineDraft()` seeds a blank
 * draft on mount (guarded by `hasStartedDraft` so it only runs once), and
 * every field/task change (rename, schedule, add/edit/delete task) mutates
 * only that draft via the same mutators edit mode uses, until the appbar
 * Save action calls `saveRoutineDraft()` — which, since this draft's id
 * isn't in the persisted list yet, appends it rather than replacing an
 * existing routine. `draftId` mirrors the id `beginNewRoutineDraft()`
 * returned, so the screen only renders once `draftRoutine` is actually
 * this screen's own draft (matching the same defensive pattern the
 * add/edit-task screens use for their own `draftRoutine` checks) rather
 * than a stale draft left over from elsewhere. Unlike the routine detail
 * screen's edit mode, leaving this screen always shows the Cancel/Discard/Save
 * confirmation dialog on back (hardware or appbar), even with no changes —
 * there's no "original routine" to diff the draft against, and discarding
 * an untouched new routine is exactly as destructive as discarding a
 * filled-in one (it's never been saved either way). The appbar Save action
 * and the dialog's own Save differ in where they navigate afterwards: the
 * former is "I'm done, show me the routine" (`/routine/${id}`), the latter
 * is "I was leaving anyway, just keep it" (back to home). The name field is
 * a plain always-editable `TextInput` (no separate view/pencil toggle),
 * matching the routine detail screen's edit mode rather than the tap-to-edit
 * `EditableTitle` pattern used elsewhere — bound to local `nameDraft` state
 * rather than `draftRoutine.name` directly, purely so it stays a normal
 * controlled input while typing (every keystroke also calls
 * `renameDraftRoutine` to keep the context draft in sync), same reasoning
 * as the routine detail screen's edit mode. The task list (including
 * drag/accessible reorder and the empty-state hint) is the shared
 * `RoutineTaskList` component, also used by the routine detail screen.
 * Deleting a task shows its own confirmation dialog keyed by
 * `taskPendingDeleteId`, mirroring the routine detail screen's edit mode —
 * kept here rather than inside `RoutineTaskList` so `handleBack` can
 * dismiss it before any other back-handling step.
 */
export default function NewRoutine() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    draftRoutine,
    beginNewRoutineDraft,
    discardRoutineDraft,
    saveRoutineDraft,
    renameDraftRoutine,
    updateDraftRoutineSchedule,
    moveDraftTask,
    deleteDraftTask,
  } = useRoutinesContext();
  const notificationPermission = useNotificationPermission();
  const hasStartedDraft = useRef(false);
  const userHasChangedNotificationMode = useRef(false);

  const [draftId, setDraftId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [isDiscardDialogVisible, setIsDiscardDialogVisible] = useState(false);
  const [taskPendingDeleteId, setTaskPendingDeleteId] = useState<string | null>(null);
  const [isTimeSheetOpen, setIsTimeSheetOpen] = useState(false);
  const [isFrequencySheetOpen, setIsFrequencySheetOpen] = useState(false);
  const contentBottomPadding = FAB_CLEARANCE + LIST_BOTTOM_BREATHING_ROOM + insets.bottom;
  useNavigationBarColor((isTimeSheetOpen || isFrequencySheetOpen) ? paperTheme.colors.surface : paperTheme.colors.background);

  useEffect(() => {
    if (!hasStartedDraft.current) {
      hasStartedDraft.current = true;
      const draft = beginNewRoutineDraft();
      setDraftId(draft.id);
    }
  }, [beginNewRoutineDraft]);

  useEffect(() => {
    if (notificationPermission === false && !userHasChangedNotificationMode.current) {
      updateDraftRoutineSchedule({ notificationMode: 'manual' });
    }
  }, [notificationPermission, updateDraftRoutineSchedule]);

  const routine = draftRoutine?.id === draftId ? draftRoutine : undefined;

  function handleChangeName(text: string) {
    setNameDraft(text);
    renameDraftRoutine(text);
  }

  function handleSavePress() {
    if (!routine) {
      return;
    }
    saveRoutineDraft();
    router.replace(`/routine/${routine.id}`);
  }

  function handleDiscardAndExit() {
    discardRoutineDraft();
    setIsDiscardDialogVisible(false);
    router.back();
  }

  function handleSaveAndExit() {
    saveRoutineDraft();
    setIsDiscardDialogVisible(false);
    router.replace('/');
  }

  function handleBack() {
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
    setIsDiscardDialogVisible(true);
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
        <Appbar.Action icon="check" accessibilityLabel="Save routine" rippleColor="transparent" onPress={handleSavePress} />
      </Appbar.Header>
      {routine && (
        <NestableScrollContainer
          style={styles.scrollContainer}
          contentContainerStyle={[styles.content, { paddingBottom: contentBottomPadding }]}
        >
          <View style={styles.titleRow}>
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
          </View>
          <View style={styles.scheduleRow}>
            <TimeFrequencyRow
              time={routine.time}
              frequency={routine.frequency}
              notificationMode={routine.notificationMode}
              notificationPermission={notificationPermission}
              onChangeNotificationMode={(notificationMode) => {
                userHasChangedNotificationMode.current = true;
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
          <RoutineTaskList
            tasks={routine.tasks}
            editable
            emptyHint="Tap the + button to add a task."
            onEditTask={(taskId) => router.push(`/routine/${routine.id}/task/${taskId}`)}
            onMoveTask={moveDraftTask}
            onRequestDeleteTask={(taskId) => setTaskPendingDeleteId(taskId)}
          />
        </NestableScrollContainer>
      )}
      {routine && (
        <FAB
          icon="plus"
          accessibilityLabel="Add task"
          style={[styles.fab, { bottom: FAB_BOTTOM_MARGIN + insets.bottom }]}
          onPress={handleAddTask}
        />
      )}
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
  },
  fab: {
    position: 'absolute',
    right: 24,
  },
});
