import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Button, Dialog, HelperText, IconButton, Portal, Text, TextInput } from 'react-native-paper';

import { IconPickerModal } from './IconPickerModal';
import { getTaskIcon } from '../constants/taskIcons';
import type { Task } from '../types/routine';
import { formatDuration } from '../utils/time';

const DURATION_STEP_MINUTES = 0.5;
const MIN_DURATION_MINUTES = 0.5;

export interface TaskUpdates {
  name: string;
  durationMinutes: number;
  icon: string;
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
  const [iconDraft, setIconDraft] = useState('');
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const isNameDraftEmpty = nameDraft.trim().length === 0;

  useEffect(() => {
    if (task) {
      setNameDraft(task.name);
      setDurationDraft(task.durationMinutes);
      setIconDraft(task.icon);
    }
  }, [task]);

  function handleSave() {
    if (isNameDraftEmpty) {
      return;
    }
    onSave({ name: nameDraft.trim(), durationMinutes: durationDraft, icon: iconDraft });
  }

  function handleSelectIcon(iconId: string) {
    setIconDraft(iconId);
    setIsPickerVisible(false);
  }

  function decreaseDuration() {
    setDurationDraft((current) => Math.max(MIN_DURATION_MINUTES, current - DURATION_STEP_MINUTES));
  }

  function increaseDuration() {
    setDurationDraft((current) => current + DURATION_STEP_MINUTES);
  }

  const icon = getTaskIcon(iconDraft);

  if (isPickerVisible) {
    return (
      <IconPickerModal
        visible
        selectedIconId={iconDraft}
        onSelect={handleSelectIcon}
        onDismiss={() => setIsPickerVisible(false)}
      />
    );
  }

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Edit task</Dialog.Title>
        <Dialog.Content>
          <View style={styles.nameRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose task icon"
              onPress={() => setIsPickerVisible(true)}
              style={styles.iconPreview}
            >
              {icon && (
                <Image testID="task-icon-preview" source={icon.source} style={styles.iconPreviewImage} />
              )}
            </Pressable>
            <TextInput
              mode="flat"
              label="Task name"
              value={nameDraft}
              onChangeText={setNameDraft}
              error={isNameDraftEmpty}
              accessibilityLabel="Task name"
              style={[styles.nameInput, styles.nameInputFlex]}
            />
          </View>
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconPreview: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  iconPreviewImage: {
    width: 32,
    height: 32,
  },
  nameInput: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  nameInputFlex: {
    flex: 1,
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
