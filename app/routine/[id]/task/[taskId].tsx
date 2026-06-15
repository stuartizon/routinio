import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';

import { DURATION_STEP_MINUTES, MIN_DURATION_MINUTES, TaskFields } from '../../../../components/TaskFields';
import { useRoutinesContext } from '../../../../contexts/RoutinesContext';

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
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);
  const isNameDraftEmpty = nameDraft.trim().length === 0;

  const [draftName, setDraftName] = useState(task?.name ?? '');
  const [draftIcon, setDraftIcon] = useState(task?.icon ?? '');
  const [draftDurationMinutes, setDraftDurationMinutes] = useState(task?.durationMinutes ?? 0);

  const hasInitializedDraft = useRef(false);

  useEffect(() => {
    if (task && !hasInitializedDraft.current) {
      hasInitializedDraft.current = true;
      setDraftName(task.name);
      setDraftIcon(task.icon);
      setDraftDurationMinutes(task.durationMinutes);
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

  function decreaseDuration() {
    const next = Math.max(MIN_DURATION_MINUTES, draftDurationMinutes - DURATION_STEP_MINUTES);
    setDraftDurationMinutes(next);
    if (routine && task) {
      updateTask(routine.id, task.id, { durationMinutes: next });
    }
  }

  function increaseDuration() {
    const next = draftDurationMinutes + DURATION_STEP_MINUTES;
    setDraftDurationMinutes(next);
    if (routine && task) {
      updateTask(routine.id, task.id, { durationMinutes: next });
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
            showNameError={isEditingName && isNameDraftEmpty}
            icon={draftIcon}
            isPickerExpanded={isPickerExpanded}
            onOpenPicker={() => setIsPickerExpanded(true)}
            onClosePicker={() => setIsPickerExpanded(false)}
            onSelectIcon={handleSelectIcon}
            durationMinutes={draftDurationMinutes}
            onDecreaseDuration={decreaseDuration}
            onIncreaseDuration={increaseDuration}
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
