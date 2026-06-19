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
 * delete. Unlike the add-task screen, icon and duration changes save
 * immediately via `updateTask` (no separate save step) — only the name
 * goes through draft state, committed on blur/submit/back, so a name edit
 * can still be cancelled by navigating away mid-edit without saving an
 * empty/partial value. `hasInitializedDraft` guards against re-seeding the
 * drafts from `task` after the first load, since `task` is re-derived from
 * the routines list on every render and would otherwise stomp in-progress
 * edits whenever an unrelated routines update causes a re-render.
 */
export default function TaskDetail() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id, taskId } = useLocalSearchParams<{ id: string; taskId: string }>();
  const { routines, updateTask, deleteTask } = useRoutinesContext();
  const routine = routines.find((candidate) => candidate.id === id);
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
    if (routine && task && newName !== task.name) {
      updateTask(routine.id, task.id, { name: newName });
    }
  }

  function handleDelete() {
    if (!routine || !task) {
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    deleteTask(routine.id, task.id);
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
    if (routine && task) {
      updateTask(routine.id, task.id, { durationSeconds: next });
    }
  }

  function handleSelectIcon(iconId: string) {
    setDraftIcon(iconId);
    setIsPickerExpanded(false);
    if (routine && task) {
      updateTask(routine.id, task.id, { icon: iconId });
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
