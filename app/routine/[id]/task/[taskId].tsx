import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';

import { TaskFields } from '../../../../components/TaskFields';
import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../../../hooks/useNavigationBarColor';

/**
 * Edit-task screen: name, icon, and duration via shared `TaskFields`, plus
 * delete. Only reachable from the routine detail screen's edit mode, so it
 * reads/writes the in-progress `draftRoutine` (see
 * docs/adr/0012-routine-edit-mode-draft-session.md) rather than the
 * persisted routine — nothing here reaches storage until the outer routine
 * draft is saved. Unlike the add-task screen, icon and duration changes
 * apply to the draft immediately via `updateDraftTask` (no separate save
 * step) — only the name goes through local draft state, committed on
 * blur/submit/back, so a name edit can still be cancelled by navigating
 * away mid-edit without applying an empty/partial value. `hasInitializedDraft`
 * guards against re-seeding the drafts from `task` after the first load,
 * since `task` is re-derived from `draftRoutine` on every render and would
 * otherwise stomp in-progress edits whenever an unrelated update causes a
 * re-render.
 */
export default function TaskDetail() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id, taskId } = useLocalSearchParams<{ id: string; taskId: string }>();
  const { draftRoutine, updateDraftTask, deleteDraftTask } = useRoutinesContext();
  const routine = draftRoutine?.id === id ? draftRoutine : undefined;
  const task = routine?.tasks.find((candidate) => candidate.id === taskId);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [isPickerExpanded, setIsPickerExpanded] = useState(false);
  const [isDurationPickerOpen, setIsDurationPickerOpen] = useState(false);
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);
  const isNameDraftEmpty = nameDraft.trim().length === 0;
  useNavigationBarColor(
    isPickerExpanded || isDurationPickerOpen ? paperTheme.colors.surface : paperTheme.colors.background,
  );

  const [draftName, setDraftName] = useState(task?.name ?? '');
  const [draftIcon, setDraftIcon] = useState(task?.icon ?? '');
  const [draftDurationSeconds, setDraftDurationSeconds] = useState(task?.durationSeconds ?? 0);

  const hasInitializedDraft = useRef(false);

  useEffect(() => {
    if (task && !hasInitializedDraft.current) {
      hasInitializedDraft.current = true;
      setDraftName(task.name);
      setDraftIcon(task.icon);
      setDraftDurationSeconds(task.durationSeconds);
    }
  }, [task]);

  function startEditingName() {
    if (!task) {
      return;
    }
    setNameDraft(draftName);
    setIsEditingName(true);
  }

  function commitNameEdit() {
    if (isNameDraftEmpty) {
      return;
    }
    const newName = nameDraft.trim();
    setDraftName(newName);
    setIsEditingName(false);
    if (task && newName !== task.name) {
      updateDraftTask(task.id, { name: newName });
    }
  }

  function handleDelete() {
    if (!task) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    deleteDraftTask(task.id);
    setIsDeleteDialogVisible(false);
    router.back();
  }

  function handleBack() {
    if (isDeleteDialogVisible) {
      setIsDeleteDialogVisible(false);
      return;
    }
    if (isPickerExpanded) {
      setIsPickerExpanded(false);
      return;
    }
    if (isDurationPickerOpen) {
      setIsDurationPickerOpen(false);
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

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  });

  function changeDuration(next: number) {
    setDraftDurationSeconds(next);
    if (task) {
      updateDraftTask(task.id, { durationSeconds: next });
    }
  }

  function handleSelectIcon(iconId: string) {
    setDraftIcon(iconId);
    setIsPickerExpanded(false);
    if (task) {
      updateDraftTask(task.id, { icon: iconId });
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
      </Appbar.Header>
      {task && (
        <View style={styles.content}>
          <TaskFields
            name={draftName}
            isEditingName={isEditingName}
            nameDraft={nameDraft}
            onChangeNameDraft={setNameDraft}
            onStartEditingName={startEditingName}
            onCommitNameEdit={commitNameEdit}
            namePlaceholder="e.g. Brush teeth"
            showNameError={isEditingName && isNameDraftEmpty}
            icon={draftIcon}
            isPickerExpanded={isPickerExpanded}
            onOpenPicker={() => setIsPickerExpanded(true)}
            onClosePicker={() => setIsPickerExpanded(false)}
            onSelectIcon={handleSelectIcon}
            durationSeconds={draftDurationSeconds}
            onChangeDuration={changeDuration}
            isDurationPickerOpen={isDurationPickerOpen}
            onOpenDurationPicker={() => setIsDurationPickerOpen(true)}
            onCloseDurationPicker={() => setIsDurationPickerOpen(false)}
          />

          <Button
            mode="outlined"
            textColor={paperTheme.colors.error}
            buttonColor={paperTheme.colors.surface}
            style={[styles.deleteButton, { borderColor: paperTheme.colors.error }]}
            onPress={() => setIsDeleteDialogVisible(true)}
          >
            Delete task
          </Button>
        </View>
      )}
      <Portal>
        <Dialog visible={isDeleteDialogVisible} onDismiss={() => setIsDeleteDialogVisible(false)}>
          <Dialog.Title>Delete this task?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">This will remove it from the routine.</Text>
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
  deleteButton: {
    alignSelf: 'center',
    marginTop: 24,
  },
});
