import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { BackHandler, Image, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Appbar, Icon, Portal, Text, TextInput, TouchableRipple, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { SuggestedTask } from '../constants/suggestedTasks';
import { getTaskIcon } from '../constants/taskIcons';
import { useNavigationBarColor } from '../hooks/useNavigationBarColor';
import { formatDuration } from '../utils/time';
import { DurationPicker } from './DurationPicker';
import { IconPicker } from './IconPicker';
import { SuggestedTasks } from './SuggestedTasks';

// Expands the touch target of the duration control without affecting its
// visual size, since hitSlop doesn't take up layout space — matches the
// hitSlop TimeFrequencyRow uses for the equivalent controls on the edit
// routine screen.
const CONTROL_HIT_SLOP = { top: 10, left: 10, bottom: 10, right: 10 };

interface TaskEditorScreenProps {
  name: string;
  onChangeName: (text: string) => void;
  icon: string;
  onSelectIcon: (iconId: string) => void;
  durationSeconds: number;
  onChangeDuration: (durationSeconds: number) => void;
  /** Called on back (hardware or appbar) once no picker is open to close first. */
  onBack: () => void;
  /** Called when a row in the suggested-tasks list (below the duration control) is tapped. */
  onSelectSuggestion: (task: SuggestedTask) => void;
}

/**
 * Shared screen for the add-task and edit-task routes
 * (`app/routine/[id]/task/new.tsx` and `app/routine/[id]/task/[taskId].tsx`)
 * — appbar with a back action, the name/duration/icon fields and their
 * bottom-sheet pickers, and the matching nav bar color and hardware back
 * handling, factored out so both routes stay in sync rather than
 * duplicating this layout. Both routes are only ever reached from the
 * routine detail screen's edit mode, so the name field is a plain
 * always-editable `TextInput` (no separate view/pencil toggle), the same
 * reasoning the routine name field on the routine detail screen uses —
 * see docs/adr/0010-routine-view-edit-split.md. Purely
 * controlled/presentational beyond the picker-open state: field values
 * and what happens when they change or when the screen is left are
 * entirely up to the caller via props. Below the duration control, a
 * `SuggestedTasks` list fills the remaining space; selecting a row only
 * calls `onSelectSuggestion` with the chosen preset — applying its values
 * and deciding what "back" means for that preset's fields is left to the
 * caller, same as every other field here. Back (hardware or appbar) closes
 * an open picker first; only once both pickers are closed does it call
 * `onBack` — the two routes differ here (edit-task just navigates back,
 * add-task commits the new task to the draft first, see
 * docs/adr/0013-add-task-screen-kept-separate-commits-on-back.md), but
 * that difference lives entirely in the `onBack` prop, not in this
 * component.
 */
export function TaskEditorScreen({
  name,
  onChangeName,
  icon: iconId,
  onSelectIcon,
  durationSeconds,
  onChangeDuration,
  onBack,
  onSelectSuggestion,
}: TaskEditorScreenProps) {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const icon = getTaskIcon(iconId);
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

  function handleSelectIcon(selectedIconId: string) {
    setIsPickerExpanded(false);
    onSelectIcon(selectedIconId);
  }

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
      </Appbar.Header>
      <View style={styles.content}>
        <View style={styles.nameRow}>
          <TouchableRipple
            borderless
            accessibilityRole="button"
            accessibilityLabel="Choose task icon"
            rippleColor={paperTheme.colors.primaryContainer}
            hitSlop={CONTROL_HIT_SLOP}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              Keyboard.dismiss();
              setIsPickerExpanded(true);
            }}
            style={[styles.iconPreview, { backgroundColor: paperTheme.colors.surface }]}
          >
            {icon && <Image testID="task-icon-preview" source={icon.source} style={styles.iconPreviewImage} />}
          </TouchableRipple>
          <TextInput
            mode="flat"
            dense
            value={name}
            onChangeText={onChangeName}
            placeholder="e.g. Brush teeth"
            placeholderTextColor={paperTheme.colors.outline}
            autoFocus
            accessibilityLabel="Task name"
            style={styles.nameInput}
            contentStyle={paperTheme.fonts.headlineMedium}
          />
        </View>

        <TouchableRipple
          borderless
          accessibilityRole="button"
          accessibilityLabel="Edit task duration"
          rippleColor={paperTheme.colors.primaryContainer}
          hitSlop={CONTROL_HIT_SLOP}
          style={styles.durationControl}
          onPress={() => {
            Keyboard.dismiss();
            setIsDurationPickerOpen(true);
          }}
        >
          <View style={styles.durationContent}>
            <Icon source="timer-sand" size={18} color={paperTheme.colors.primary} />
            <Text style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}>
              {formatDuration(durationSeconds)}
            </Text>
          </View>
        </TouchableRipple>

        <View style={styles.suggestions}>
          <SuggestedTasks onSelect={onSelectSuggestion} />
        </View>

        {isPickerExpanded && (
          <Portal>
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
                  style={[styles.handle, { backgroundColor: paperTheme.colors.surfaceVariant }]}
                  importantForAccessibility="no-hide-descendants"
                />
                <IconPicker selectedIconId={iconId} onSelect={handleSelectIcon} />
              </View>
            </View>
          </Portal>
        )}

        {isDurationPickerOpen && (
          <Portal>
            <View style={styles.overlay} accessibilityViewIsModal>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close duration picker"
                onPress={() => setIsDurationPickerOpen(false)}
                style={[styles.scrim, { backgroundColor: paperTheme.colors.backdrop }]}
              />
              <View
                style={[
                  styles.durationSheet,
                  { backgroundColor: paperTheme.colors.surface, paddingBottom: Math.max(insets.bottom, 24) },
                ]}
              >
                <View
                  style={[styles.handle, { backgroundColor: paperTheme.colors.surfaceVariant }]}
                  importantForAccessibility="no-hide-descendants"
                />
                <DurationPicker durationSeconds={durationSeconds} onChange={onChangeDuration} />
              </View>
            </View>
          </Portal>
        )}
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInput: {
    flex: 1,
    height: 40,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  durationControl: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: 44,
    marginTop: 8,
    borderRadius: 8,
  },
  durationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  suggestions: {
    flex: 1,
    marginTop: 16,
  },
  iconPreview: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPreviewImage: {
    width: 24,
    height: 24,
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
  durationSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    paddingTop: 8,
  },
  handle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: 8,
  },
});
