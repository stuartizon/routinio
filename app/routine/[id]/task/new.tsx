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
 * applies icon/duration changes to the draft immediately on change). The
 * name field is a plain always-editable `TextInput` (see `TaskFields`) bound
 * to local `draftName` state; `hasTouchedName` only gates when the "can't be
 * empty" error is shown, so it doesn't flash before the user has typed
 * anything.
 */
export default function AddTask() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { draftRoutine, addDraftTask } = useRoutinesContext();
  const routine = draftRoutine?.id === id ? draftRoutine : undefined;

  const [draftName, setDraftName] = useState('');
  const [hasTouchedName, setHasTouchedName] = useState(false);
  const [draftIcon, setDraftIcon] = useState(DEFAULT_TASK_ICON);
  const [draftDurationSeconds, setDraftDurationSeconds] = useState(DEFAULT_TASK_DURATION_SECONDS);
  const [isPickerExpanded, setIsPickerExpanded] = useState(false);
  const [isDurationPickerOpen, setIsDurationPickerOpen] = useState(false);
  const [isDiscardDialogVisible, setIsDiscardDialogVisible] = useState(false);
  useNavigationBarColor(
    isPickerExpanded || isDurationPickerOpen ? paperTheme.colors.surface : paperTheme.colors.background,
  );

  const isNameEmpty = draftName.trim().length === 0;
  const isSaveDisabled = isNameEmpty;
  const showNameError = hasTouchedName && isNameEmpty;

  function handleChangeName(text: string) {
    setDraftName(text);
    setHasTouchedName(true);
  }

  function handleSave() {
    if (!routine || isSaveDisabled) {
      return;
    }
    addDraftTask({ name: draftName.trim(), icon: draftIcon, durationSeconds: draftDurationSeconds });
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

  function handleOpenPicker() {
    setHasTouchedName(true);
    setIsPickerExpanded(true);
  }

  function handleOpenDurationPicker() {
    setHasTouchedName(true);
    setIsDurationPickerOpen(true);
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
            onChangeName={handleChangeName}
            showNameError={showNameError}
            namePlaceholder="e.g. Brush teeth"
            icon={draftIcon}
            isPickerExpanded={isPickerExpanded}
            onOpenPicker={handleOpenPicker}
            onClosePicker={() => setIsPickerExpanded(false)}
            onSelectIcon={handleSelectIcon}
            durationSeconds={draftDurationSeconds}
            onChangeDuration={setDraftDurationSeconds}
            isDurationPickerOpen={isDurationPickerOpen}
            onOpenDurationPicker={handleOpenDurationPicker}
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
