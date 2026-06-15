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
  const [isDiscardDialogVisible, setIsDiscardDialogVisible] = useState(false);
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

  const effectiveName = isEditingName && !isNameDraftEmpty ? nameDraft.trim() : draftName;
  const isDirty = !!task
    && (effectiveName !== task.name || draftIcon !== task.icon || draftDurationMinutes !== task.durationMinutes);
  const isSaveDisabled = (isEditingName && isNameDraftEmpty) || !isDirty;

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
    setDraftName(nameDraft.trim());
    setIsEditingName(false);
  }

  function handleSave() {
    if (!routine || !task || isSaveDisabled) {
      return;
    }
    updateTask(routine.id, task.id, { name: effectiveName, icon: draftIcon, durationMinutes: draftDurationMinutes });
    router.back();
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
    if (isDiscardDialogVisible) {
      setIsDiscardDialogVisible(false);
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
    if (isDirty) {
      setIsDiscardDialogVisible(true);
      return;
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
    setDraftDurationMinutes((current) => Math.max(MIN_DURATION_MINUTES, current - DURATION_STEP_MINUTES));
  }

  function increaseDuration() {
    setDraftDurationMinutes((current) => current + DURATION_STEP_MINUTES);
  }

  function handleSelectIcon(iconId: string) {
    setDraftIcon(iconId);
    setIsPickerExpanded(false);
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

          <View style={styles.actionsRow}>
            <Button
              mode="outlined"
              textColor={paperTheme.colors.error}
              buttonColor={paperTheme.colors.surface}
              style={[styles.actionButton, { borderColor: paperTheme.colors.error }]}
              onPress={() => setIsDeleteDialogVisible(true)}
            >
              Delete task
            </Button>
            <Button
              mode="contained"
              style={styles.actionButton}
              onPress={handleSave}
              disabled={isSaveDisabled}
            >
              Save task
            </Button>
          </View>
        </View>
      )}
      <Portal>
        <Dialog visible={isDiscardDialogVisible} onDismiss={() => setIsDiscardDialogVisible(false)}>
          <Dialog.Title>Discard changes?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">Your changes haven&apos;t been saved.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsDiscardDialogVisible(false)}>Cancel</Button>
            <Button onPress={() => router.back()}>Discard</Button>
            <Button onPress={handleSave} disabled={isSaveDisabled}>Save</Button>
          </Dialog.Actions>
        </Dialog>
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
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 40,
  },
  actionButton: {
    flex: 1,
  },
});
