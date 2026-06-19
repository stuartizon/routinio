import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, useTheme } from 'react-native-paper';

import { useNavigationBarColor } from '../hooks/useNavigationBarColor';
import { TaskFields } from './TaskFields';

interface TaskEditorScreenProps {
  name: string;
  onChangeName: (text: string) => void;
  icon: string;
  onSelectIcon: (iconId: string) => void;
  durationSeconds: number;
  onChangeDuration: (durationSeconds: number) => void;
  /** Called on back (hardware or appbar) once no picker is open to close first. */
  onBack: () => void;
}

/**
 * Shared screen shell for the add-task and edit-task routes
 * (`app/routine/[id]/task/new.tsx` and `app/routine/[id]/task/[taskId].tsx`)
 * — appbar with a back action, icon/duration picker open state, and the
 * matching nav bar color and hardware back handling, wrapped around
 * `TaskFields`. Purely presentational/controlled like `TaskFields` itself:
 * field values and what happens when they change or when the screen is
 * left are entirely up to the caller via props — this component only owns
 * UI state (which picker is open) that has no bearing on either route's
 * persistence model. Back (hardware or appbar) closes an open picker
 * first; only once both pickers are closed does it call `onBack` — the two
 * routes differ here (edit-task just navigates back, add-task commits the
 * new task to the draft first, see
 * docs/adr/0013-add-task-screen-kept-separate-commits-on-back.md), but
 * that difference lives entirely in the `onBack` prop, not in this
 * component.
 */
export function TaskEditorScreen({
  name,
  onChangeName,
  icon,
  onSelectIcon,
  durationSeconds,
  onChangeDuration,
  onBack,
}: TaskEditorScreenProps) {
  const paperTheme = useTheme();
  const [isPickerExpanded, setIsPickerExpanded] = useState(false);
  const [isDurationPickerOpen, setIsDurationPickerOpen] = useState(false);
  useNavigationBarColor(
    isPickerExpanded || isDurationPickerOpen ? paperTheme.colors.surface : paperTheme.colors.background,
  );

  function handleBack() {
    if (isPickerExpanded) {
      setIsPickerExpanded(false);
      return;
    }
    if (isDurationPickerOpen) {
      setIsDurationPickerOpen(false);
      return;
    }
    onBack();
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  });

  function handleSelectIcon(iconId: string) {
    setIsPickerExpanded(false);
    onSelectIcon(iconId);
  }

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
      </Appbar.Header>
      <View style={styles.content}>
        <TaskFields
          name={name}
          onChangeName={onChangeName}
          namePlaceholder="e.g. Brush teeth"
          icon={icon}
          isPickerExpanded={isPickerExpanded}
          onOpenPicker={() => setIsPickerExpanded(true)}
          onClosePicker={() => setIsPickerExpanded(false)}
          onSelectIcon={handleSelectIcon}
          durationSeconds={durationSeconds}
          onChangeDuration={onChangeDuration}
          isDurationPickerOpen={isDurationPickerOpen}
          onOpenDurationPicker={() => setIsDurationPickerOpen(true)}
          onCloseDurationPicker={() => setIsDurationPickerOpen(false)}
        />
      </View>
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
