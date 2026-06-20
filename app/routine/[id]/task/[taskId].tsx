import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, useTheme } from 'react-native-paper';

import { TaskEditorScreen } from '../../../../components/TaskEditorScreen';
import type { SuggestedTask } from '../../../../constants/suggestedTasks';
import { useRoutinesContext } from '../../../../contexts/RoutinesContext';

/**
 * Edit-task screen: name, icon, and duration via the shared
 * `TaskEditorScreen`. Only reachable from the routine detail
 * screen's edit mode, so it reads/writes the in-progress `draftRoutine`
 * (see docs/adr/0012-routine-edit-mode-draft-session.md) rather than the
 * persisted routine — nothing here reaches storage until the outer
 * routine draft is saved. Since the screen is only ever shown while
 * already editing, every field — including the name, which has no
 * validation — applies to the draft immediately via `updateDraftTask` on
 * every keystroke (no separate save step), so `onBack` is just
 * `router.back()`. An empty or whitespace-only name is pushed to the
 * draft as-is; see `getTaskDisplayName` for how it's shown once saved.
 * Deleting a task is handled from the routine edit screen's per-row
 * delete control, not from here. Picking a row from the suggested-tasks
 * list replaces the name/icon/duration fields with that preset's values
 * (discarding whatever was there before) and persists it the same way as
 * any other field change, but doesn't navigate back — same as every other
 * field on this screen, the user leaves whenever they're ready.
 * `hasInitializedDraft` guards against
 * re-seeding the drafts from `task` after the first load, since `task` is
 * re-derived from `draftRoutine` on every render and would otherwise
 * stomp in-progress edits whenever an unrelated update causes a
 * re-render.
 */
export default function TaskDetail() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id, taskId } = useLocalSearchParams<{ id: string; taskId: string }>();
  const { draftRoutine, updateDraftTask } = useRoutinesContext();
  const routine = draftRoutine?.id === id ? draftRoutine : undefined;
  const task = routine?.tasks.find((candidate) => candidate.id === taskId);

  const [draftName, setDraftName] = useState(task?.name ?? '');
  const [draftIcon, setDraftIcon] = useState(task?.icon ?? '');
  const [draftDurationSeconds, setDraftDurationSeconds] = useState(task?.durationSeconds ?? 0);

  const hasInitializedDraft = useRef(false);

  useEffect(() => {
    if (task && !hasInitializedDraft.current) {
      hasInitializedDraft.current = true;
      setDraftName(task.name);
      setDraftIcon(task.icon);
      setDraftDurationSeconds(task.durationSeconds);
    }
  }, [task]);

  if (!task) {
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
      onChangeName={(text) => {
        setDraftName(text);
        updateDraftTask(task.id, { name: text });
      }}
      icon={draftIcon}
      onSelectIcon={(iconId) => {
        setDraftIcon(iconId);
        updateDraftTask(task.id, { icon: iconId });
      }}
      durationSeconds={draftDurationSeconds}
      onChangeDuration={(next) => {
        setDraftDurationSeconds(next);
        updateDraftTask(task.id, { durationSeconds: next });
      }}
      onBack={() => router.back()}
      onSelectSuggestion={(suggestion: SuggestedTask) => {
        setDraftName(suggestion.name);
        setDraftIcon(suggestion.icon);
        setDraftDurationSeconds(suggestion.durationSeconds);
        updateDraftTask(task.id, {
          name: suggestion.name,
          icon: suggestion.icon,
          durationSeconds: suggestion.durationSeconds,
        });
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
