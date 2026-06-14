import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Dialog, HelperText, IconButton, Portal, Text, TextInput } from 'react-native-paper';

import type { Task } from '../types/routine';
import { formatDuration } from '../utils/time';

const DURATION_STEP_MINUTES = 0.5;
const MIN_DURATION_MINUTES = 0.5;

export interface TaskUpdates {
  name: string;
  durationMinutes: number;
}

interface EditTaskDialogProps {
  visible: boolean;
  task: Task | null;
  onDismiss: () => void;
  onSave: (updates: TaskUpdates) => void;
}

export function EditTaskDialog({ visible, task, onDismiss, onSave }: EditTaskDialogProps) {
  const [nameDraft, setNameDraft] = useState('');
  const [durationDraft, setDurationDraft] = useState(MIN_DURATION_MINUTES);
  const isNameDraftEmpty = nameDraft.trim().length === 0;

  useEffect(() => {
    if (task) {
      setNameDraft(task.name);
      setDurationDraft(task.durationMinutes);
    }
  }, [task]);

  function handleSave() {
    if (isNameDraftEmpty) {
      return;
    }
    onSave({ name: nameDraft.trim(), durationMinutes: durationDraft });
  }

  function decreaseDuration() {
    setDurationDraft((current) => Math.max(MIN_DURATION_MINUTES, current - DURATION_STEP_MINUTES));
  }

  function increaseDuration() {
    setDurationDraft((current) => current + DURATION_STEP_MINUTES);
  }

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Edit task</Dialog.Title>
        <Dialog.Content>
          <TextInput
            mode="flat"
            label="Task name"
            value={nameDraft}
            onChangeText={setNameDraft}
            error={isNameDraftEmpty}
            accessibilityLabel="Task name"
            style={styles.nameInput}
          />
          {isNameDraftEmpty && (
            <HelperText type="error" visible>
              Task name can&apos;t be empty
            </HelperText>
          )}
          <Text variant="labelLarge" style={styles.durationLabel}>
            Duration
          </Text>
          <View style={styles.durationRow}>
            <IconButton
              icon="minus"
              accessibilityLabel="Decrease duration"
              onPress={decreaseDuration}
              disabled={durationDraft <= MIN_DURATION_MINUTES}
            />
            <Text variant="titleMedium" style={styles.durationValue}>
              {formatDuration(durationDraft)}
            </Text>
            <IconButton icon="plus" accessibilityLabel="Increase duration" onPress={increaseDuration} />
          </View>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button onPress={handleSave} disabled={isNameDraftEmpty}>
            Save
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  nameInput: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  durationLabel: {
    marginTop: 16,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationValue: {
    minWidth: 120,
    textAlign: 'center',
  },
});
