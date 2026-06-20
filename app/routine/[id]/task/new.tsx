import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, useTheme } from 'react-native-paper';

import { TaskEditorScreen } from '../../../../components/TaskEditorScreen';
import type { SuggestedTask } from '../../../../constants/suggestedTasks';
import { useRoutinesContext } from '../../../../contexts/RoutinesContext';

const DEFAULT_TASK_ICON = 'star';
const DEFAULT_TASK_DURATION_SECONDS = 60;

/**
 * Add-task screen: name, icon, and duration via the shared
 * `TaskEditorScreen`. Only reachable from the routine detail
 * screen's edit mode, so it operates on the in-progress `draftRoutine`
 * (see docs/adr/0012-routine-edit-mode-draft-session.md). Unlike
 * `task/[taskId].tsx`, field changes here only update local state —
 * `draftRoutine` is never touched while this screen has focus. The new
 * task is committed via `addDraftTask` exactly once, in `onBack`
 * (hardware or appbar), with no save action and no discard confirmation:
 * back always commits, using whatever values are currently in the
 * fields (defaults if untouched). This isn't a "save" step so much as
 * it's a way to delay the draft mutation until it's no longer visible on
 * the routine detail screen underneath — adding the task immediately
 * (and navigating here) made it flash into that screen's task list before
 * the navigation transition covered it; committing on the way back
 * instead means the routine detail screen is already hidden when the
 * mutation happens, and is only revealed already showing the finished
 * task — see docs/adr/0013-add-task-screen-kept-separate-commits-on-back.md.
 * Picking a row from the suggested-tasks list just overwrites the local
 * name/icon/duration state with that preset's values, the same as editing
 * any field by hand — it doesn't commit or navigate, leaving the user free
 * to keep adjusting before going back themselves.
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

  function handleBack() {
    addDraftTask({ name: draftName, icon: draftIcon, durationSeconds: draftDurationSeconds });
    router.back();
  }

  function handleSelectSuggestion(task: SuggestedTask) {
    setDraftName(task.name);
    setDraftIcon(task.icon);
    setDraftDurationSeconds(task.durationSeconds);
  }

  if (!routine) {
    return (
      <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
        <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
          <Appbar.BackAction onPress={() => router.back()} rippleColor="transparent" />
        </Appbar.Header>
      </View>
    );
  }

  return (
    <TaskEditorScreen
      name={draftName}
      onChangeName={setDraftName}
      icon={draftIcon}
      onSelectIcon={setDraftIcon}
      durationSeconds={draftDurationSeconds}
      onChangeDuration={setDraftDurationSeconds}
      onBack={handleBack}
      onSelectSuggestion={handleSelectSuggestion}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
