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
 * unsaved-changes protection on back. Saving is a "check" action in the
 * appbar; discarding is handled entirely by the back button (hardware or
 * appbar), which prompts via a confirmation dialog rather than a dedicated
 * on-screen discard control. Only reachable from the routine detail
 * screen's edit mode, so it reads/writes the in-progress `draftRoutine`
 * (see docs/adr/0012-routine-edit-mode-draft-session.md) rather than the
 * persisted routine. Like the create-routine screen, all fields are local
 * draft state until the save action calls `addDraftTask` — nothing is
 * persisted here; the new task only reaches storage when the routine draft
 * itself is saved (contrast with the edit-task screen, which applies
 * icon/duration changes to the draft immediately on change). The name
 * field is a plain always-editable `TextInput` (see `TaskFields`) bound to
 * local `draftName` state — task names have no validation, so an empty or
 * whitespace-only name is saved as-is (see `getTaskDisplayName` for how
 * it's displayed once saved).
 */
export default function AddTask() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { draftRoutine, addDraftTask } = useRoutinesContext();
  const routine = draftRoutine?.id === id ? draftRoutine : undefined;

  const [draftName, setDraftName] = useState('');
  const [draftIcon, setDraftIcon] = useState(DEFAULT_TASK_ICON);
  const [draftDurationSeconds, setDraftDurationSeconds] = useState(DEFAULT_TASK_DURATION_SECONDS);
  const [isPickerExpanded, setIsPickerExpanded] = useState(false);
  const [isDurationPickerOpen, setIsDurationPickerOpen] = useState(false);
  const [isDiscardDialogVisible, setIsDiscardDialogVisible] = useState(false);
  useNavigationBarColor(
    isPickerExpanded || isDurationPickerOpen ? paperTheme.colors.surface : paperTheme.colors.background,
  );

  function handleSave() {
    if (!routine) {
      return;
    }
    addDraftTask({ name: draftName, icon: draftIcon, durationSeconds: draftDurationSeconds });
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

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
        <Appbar.Content title="" />
        <Appbar.Action
          icon="check"
          accessibilityLabel="Save task"
          rippleColor="transparent"
          onPress={handleSave}
        />
      </Appbar.Header>
      {routine && (
        <View style={styles.content}>
          <TaskFields
            name={draftName}
            onChangeName={setDraftName}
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
            <Button onPress={handleSave}>Save</Button>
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
});
