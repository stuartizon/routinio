import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Pressable, StyleSheet, View } from 'react-native';
import { Appbar, HelperText, IconButton, Text, TextInput, useTheme } from 'react-native-paper';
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
  const { routines, updateTask } = useRoutinesContext();
  const routine = routines.find((candidate) => candidate.id === id);
  const task = routine?.tasks.find((candidate) => candidate.id === taskId);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [isPickerExpanded, setIsPickerExpanded] = useState(false);
  const isNameDraftEmpty = nameDraft.trim().length === 0;

  function startEditingName() {
    if (!task) {
      return;
    }
    setNameDraft(task.name);
    setIsEditingName(true);
  }

  function commitNameEdit() {
    if (!routine || !task || isNameDraftEmpty) {
      return;
    }
    updateTask(routine.id, task.id, { name: nameDraft.trim() });
    setIsEditingName(false);
  }

  function handleBack() {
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

  const hasAutoFocusedName = useRef(false);

  useEffect(() => {
    if (focusName && task && !hasAutoFocusedName.current) {
      hasAutoFocusedName.current = true;
      setNameDraft(task.name);
      setIsEditingName(true);
    }
  }, [focusName, task]);

  function decreaseDuration() {
    if (!routine || !task) {
      return;
    }
    updateTask(routine.id, task.id, {
      durationMinutes: Math.max(MIN_DURATION_MINUTES, task.durationMinutes - DURATION_STEP_MINUTES),
    });
  }

  function increaseDuration() {
    if (!routine || !task) {
      return;
    }
    updateTask(routine.id, task.id, { durationMinutes: task.durationMinutes + DURATION_STEP_MINUTES });
  }

  function handleSelectIcon(iconId: string) {
    if (!routine || !task) {
      return;
    }
    updateTask(routine.id, task.id, { icon: iconId });
    setIsPickerExpanded(false);
  }

  const icon = task ? getTaskIcon(task.icon) : undefined;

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
                    {task.name}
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
                  disabled={task.durationMinutes <= MIN_DURATION_MINUTES}
                  rippleColor="transparent"
                />
                <Text variant="titleMedium" style={styles.durationValue}>
                  {formatDuration(task.durationMinutes)}
                </Text>
                <IconButton
                  icon="plus"
                  accessibilityLabel="Increase duration"
                  onPress={increaseDuration}
                  rippleColor="transparent"
                />
              </View>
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
                <IconPicker selectedIconId={task.icon} onSelect={handleSelectIcon} />
              </View>
            </View>
          )}
        </>
      )}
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
    marginTop: 24,
  },
  iconPreviewImage: {
    width: 64,
    height: 64,
  },
  durationCard: {
    alignSelf: 'center',
    marginTop: 24,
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
