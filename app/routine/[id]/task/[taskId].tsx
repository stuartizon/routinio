import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, useTheme } from 'react-native-paper';

import { TaskFields } from '../../../../components/TaskFields';
import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../../../hooks/useNavigationBarColor';

/**
 * Edit-task screen: name, icon, and duration via shared `TaskFields`. Only
 * reachable from the routine detail screen's edit mode, so it reads/writes
 * the in-progress `draftRoutine` (see
 * docs/adr/0012-routine-edit-mode-draft-session.md) rather than the
 * persisted routine — nothing here reaches storage until the outer routine
 * draft is saved. Since the screen is only ever shown while already
 * editing, every field applies to the draft immediately via
 * `updateDraftTask` (no separate save step) — the name field is the one
 * exception: a name update is only pushed when the trimmed value is
 * non-empty, so clearing the field to retype a name doesn't briefly commit
 * an empty/partial value to the draft, while the input itself still shows
 * whatever's typed (with a validation error) until it's non-empty again.
 * Deleting a task is handled from the routine edit screen's per-row delete
 * control, not from here. `hasInitializedDraft` guards against re-seeding
 * the drafts from `task` after the first load, since `task` is re-derived
 * from `draftRoutine` on every render and would otherwise stomp
 * in-progress edits whenever an unrelated update causes a re-render.
 */
export default function TaskDetail() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id, taskId } = useLocalSearchParams<{ id: string; taskId: string }>();
  const { draftRoutine, updateDraftTask } = useRoutinesContext();
  const routine = draftRoutine?.id === id ? draftRoutine : undefined;
  const task = routine?.tasks.find((candidate) => candidate.id === taskId);

  const [isPickerExpanded, setIsPickerExpanded] = useState(false);
  const [isDurationPickerOpen, setIsDurationPickerOpen] = useState(false);
  useNavigationBarColor(
    isPickerExpanded || isDurationPickerOpen ? paperTheme.colors.surface : paperTheme.colors.background,
  );

  const [draftName, setDraftName] = useState(task?.name ?? '');
  const [draftIcon, setDraftIcon] = useState(task?.icon ?? '');
  const [draftDurationSeconds, setDraftDurationSeconds] = useState(task?.durationSeconds ?? 0);
  const isNameEmpty = draftName.trim().length === 0;

  const hasInitializedDraft = useRef(false);

  useEffect(() => {
    if (task && !hasInitializedDraft.current) {
      hasInitializedDraft.current = true;
      setDraftName(task.name);
      setDraftIcon(task.icon);
      setDraftDurationSeconds(task.durationSeconds);
    }
  }, [task]);

  function handleChangeName(text: string) {
    setDraftName(text);
    const trimmed = text.trim();
    if (task && trimmed.length > 0) {
      updateDraftTask(task.id, { name: trimmed });
    }
  }

  function handleBack() {
    if (isPickerExpanded) {
      setIsPickerExpanded(false);
      return;
    }
    if (isDurationPickerOpen) {
      setIsDurationPickerOpen(false);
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

  function changeDuration(next: number) {
    setDraftDurationSeconds(next);
    if (task) {
      updateDraftTask(task.id, { durationSeconds: next });
    }
  }

  function handleSelectIcon(iconId: string) {
    setDraftIcon(iconId);
    setIsPickerExpanded(false);
    if (task) {
      updateDraftTask(task.id, { icon: iconId });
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
            onChangeName={handleChangeName}
            namePlaceholder="e.g. Brush teeth"
            showNameError={isNameEmpty}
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
        </View>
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
});
