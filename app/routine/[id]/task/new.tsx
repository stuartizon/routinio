import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';

import { TaskFields } from '../../../../components/TaskFields';
import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../../../hooks/useNavigationBarColor';

const DEFAULT_TASK_ICON = 'check-mark';
const DEFAULT_TASK_DURATION_SECONDS = 60;

/**
 * Add-task screen: name, icon, and duration via shared `TaskFields`, with
 * unsaved-changes protection on back/discard. Only reachable from the
 * routine detail screen's edit mode, so it reads/writes the in-progress
 * `draftRoutine` (see docs/adr/0012-routine-edit-mode-draft-session.md)
 * rather than the persisted routine. Like the create-routine screen, all
 * fields are local draft state until "Save task" calls `addDraftTask` —
 * nothing is persisted here; the new task only reaches storage when the
 * routine draft itself is saved (contrast with the edit-task screen, which
 * applies icon/duration changes to the draft immediately on change).
 */
export default function AddTask() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { draftRoutine, addDraftTask } = useRoutinesContext();
  const routine = draftRoutine?.id === id ? draftRoutine : undefined;

  const [isEditingName, setIsEditingName] = useState(true);
  const [nameDraft, setNameDraft] = useState('');
  const [hasTouchedName, setHasTouchedName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftIcon, setDraftIcon] = useState(DEFAULT_TASK_ICON);
  const [draftDurationSeconds, setDraftDurationSeconds] = useState(DEFAULT_TASK_DURATION_SECONDS);
  const [isPickerExpanded, setIsPickerExpanded] = useState(false);
  const [isDurationPickerOpen, setIsDurationPickerOpen] = useState(false);
  const [isDiscardDialogVisible, setIsDiscardDialogVisible] = useState(false);
  const isNameDraftEmpty = nameDraft.trim().length === 0;
  useNavigationBarColor(
    isPickerExpanded || isDurationPickerOpen ? paperTheme.colors.surface : paperTheme.colors.background,
  );

  const effectiveName = isEditingName && !isNameDraftEmpty ? nameDraft.trim() : draftName;
  const isSaveDisabled = effectiveName.length === 0 || (isEditingName && isNameDraftEmpty);
  const showNameError = isEditingName && isNameDraftEmpty && hasTouchedName;

  function startEditingName() {
    setNameDraft(draftName);
    setIsEditingName(true);
  }

  function commitNameEdit() {
    if (isNameDraftEmpty) {
      setHasTouchedName(true);
      return;
    }
    setDraftName(nameDraft.trim());
    setIsEditingName(false);
  }

  function handleChangeNameDraft(text: string) {
    setNameDraft(text);
    setHasTouchedName(true);
  }

  function handleSave() {
    if (!routine || isSaveDisabled) {
      return;
    }
    addDraftTask({ name: effectiveName, icon: draftIcon, durationSeconds: draftDurationSeconds });
    router.back();
  }

  function handleBack() {
    if (isDiscardDialogVisible) {
      setIsDiscardDialogVisible(false);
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
    if (isEditingName && !isNameDraftEmpty) {
      commitNameEdit();
    }
    setIsDiscardDialogVisible(true);
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  });

  function handleSelectIcon(iconId: string) {
    setDraftIcon(iconId);
    setIsPickerExpanded(false);
  }

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
      </Appbar.Header>
      {routine && (
        <View style={styles.content}>
          <TaskFields
            name={draftName}
            isEditingName={isEditingName}
            nameDraft={nameDraft}
            onChangeNameDraft={handleChangeNameDraft}
            onStartEditingName={startEditingName}
            onCommitNameEdit={commitNameEdit}
            showNameError={showNameError}
            namePlaceholder="e.g. Brush teeth"
            icon={draftIcon}
            isPickerExpanded={isPickerExpanded}
            onOpenPicker={() => setIsPickerExpanded(true)}
            onClosePicker={() => setIsPickerExpanded(false)}
            onSelectIcon={handleSelectIcon}
            durationSeconds={draftDurationSeconds}
            onChangeDuration={setDraftDurationSeconds}
            isDurationPickerOpen={isDurationPickerOpen}
            onOpenDurationPicker={() => setIsDurationPickerOpen(true)}
            onCloseDurationPicker={() => setIsDurationPickerOpen(false)}
          />

          <View style={styles.actionsRow}>
            <Button
              mode="outlined"
              buttonColor={paperTheme.colors.surface}
              style={styles.actionButton}
              onPress={() => router.back()}
            >
              Discard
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
    marginTop: 24,
  },
  actionButton: {
    flex: 1,
  },
});
