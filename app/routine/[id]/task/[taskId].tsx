import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Pressable, StyleSheet, View } from 'react-native';
import { Appbar, Button, Dialog, HelperText, IconButton, Portal, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconPicker } from '../../../../components/IconPicker';
import { getTaskIcon } from '../../../../constants/taskIcons';
import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { formatDuration } from '../../../../utils/time';

const DURATION_STEP_MINUTES = 0.5;
const MIN_DURATION_MINUTES = 0.5;

export default function TaskDetail() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, taskId, focusName } = useLocalSearchParams<{ id: string; taskId: string; focusName?: string }>();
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

  const hasAutoFocusedName = useRef(false);

  useEffect(() => {
    if (focusName && task && !hasAutoFocusedName.current) {
      hasAutoFocusedName.current = true;
      setNameDraft(draftName);
      setIsEditingName(true);
    }
  }, [focusName, task, draftName]);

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

  const icon = getTaskIcon(draftIcon);

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
      </Appbar.Header>
      {task && (
        <>
          <View style={styles.content}>
            <View style={styles.nameRow}>
              {isEditingName ? (
                <TextInput
                  mode="flat"
                  dense
                  value={nameDraft}
                  onChangeText={setNameDraft}
                  onSubmitEditing={commitNameEdit}
                  onBlur={commitNameEdit}
                  error={isNameDraftEmpty}
                  autoFocus
                  accessibilityLabel="Task name"
                  style={styles.nameInput}
                  contentStyle={paperTheme.fonts.headlineMedium}
                />
              ) : (
                <>
                  <Text variant="headlineMedium" style={styles.nameText} numberOfLines={1}>
                    {draftName}
                  </Text>
                  <IconButton
                    icon="pencil"
                    iconColor={paperTheme.colors.outline}
                    accessibilityLabel="Edit task name"
                    onPress={startEditingName}
                  />
                </>
              )}
            </View>
            {isEditingName && isNameDraftEmpty && (
              <HelperText type="error" visible>
                Task name can&apos;t be empty
              </HelperText>
            )}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose task icon"
              onPress={() => setIsPickerExpanded(true)}
              style={[styles.iconPreview, { backgroundColor: paperTheme.colors.surface }]}
            >
              {icon && <Image testID="task-icon-preview" source={icon.source} style={styles.iconPreviewImage} />}
            </Pressable>

            <View style={[styles.durationCard, { backgroundColor: paperTheme.colors.surface }]}>
              <View style={styles.durationRow}>
                <IconButton
                  icon="minus"
                  accessibilityLabel="Decrease duration"
                  onPress={decreaseDuration}
                  disabled={draftDurationMinutes <= MIN_DURATION_MINUTES}
                  rippleColor="transparent"
                />
                <Text variant="titleMedium" style={styles.durationValue}>
                  {formatDuration(draftDurationMinutes)}
                </Text>
                <IconButton
                  icon="plus"
                  accessibilityLabel="Increase duration"
                  onPress={increaseDuration}
                  rippleColor="transparent"
                />
              </View>
            </View>

            <View style={styles.actionsRow}>
              <Button
                mode="outlined"
                textColor={paperTheme.colors.error}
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

          {isPickerExpanded && (
            <View style={styles.overlay} accessibilityViewIsModal>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close icon picker"
                onPress={() => setIsPickerExpanded(false)}
                style={[styles.scrim, { backgroundColor: paperTheme.colors.backdrop }]}
              />
              <View
                style={[
                  styles.pickerSheet,
                  { backgroundColor: paperTheme.colors.surface, paddingBottom: insets.bottom },
                ]}
              >
                <View
                  style={[styles.pickerHandle, { backgroundColor: paperTheme.colors.surfaceVariant }]}
                  importantForAccessibility="no-hide-descendants"
                />
                <IconPicker selectedIconId={draftIcon} onSelect={handleSelectIcon} />
              </View>
            </View>
          )}
        </>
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    overflow: 'hidden',
  },
  nameText: {
    flex: 1,
  },
  nameInput: {
    flex: 1,
    height: 40,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  iconPreview: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 32,
  },
  iconPreviewImage: {
    width: 64,
    height: 64,
  },
  durationCard: {
    alignSelf: 'center',
    marginTop: 40,
    borderRadius: 28,
    paddingVertical: 4,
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
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 40,
  },
  actionButton: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  pickerSheet: {
    height: '75%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    paddingTop: 8,
  },
  pickerHandle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: 8,
  },
});
