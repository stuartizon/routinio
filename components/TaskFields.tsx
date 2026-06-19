import * as Haptics from 'expo-haptics';
import { Image, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Portal, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getTaskIcon } from '../constants/taskIcons';
import { formatDuration } from '../utils/time';
import { AccentChip } from './AccentChip';
import { DurationPicker } from './DurationPicker';
import { EditableTitle } from './EditableTitle';
import { IconPicker } from './IconPicker';

interface TaskFieldsProps {
  name: string;
  isEditingName: boolean;
  nameDraft: string;
  onChangeNameDraft: (text: string) => void;
  onStartEditingName: () => void;
  onCommitNameEdit: () => void;
  showNameError: boolean;
  namePlaceholder?: string;
  icon: string;
  isPickerExpanded: boolean;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  onSelectIcon: (iconId: string) => void;
  durationSeconds: number;
  onChangeDuration: (durationSeconds: number) => void;
  isDurationPickerOpen: boolean;
  onOpenDurationPicker: () => void;
  onCloseDurationPicker: () => void;
}

/**
 * Shared name/duration/icon fields for the add-task and edit-task screens —
 * factored out so both stay in sync rather than duplicating the layout and
 * bottom-sheet pickers. Purely controlled/presentational: all editing
 * state (name draft, which picker is open, etc.) is owned by the caller
 * and passed in, so this component has no state of its own beyond what's
 * needed to render.
 */
export function TaskFields({
  name,
  isEditingName,
  nameDraft,
  onChangeNameDraft,
  onStartEditingName,
  onCommitNameEdit,
  showNameError,
  namePlaceholder,
  icon: iconId,
  isPickerExpanded,
  onOpenPicker,
  onClosePicker,
  onSelectIcon,
  durationSeconds,
  onChangeDuration,
  isDurationPickerOpen,
  onOpenDurationPicker,
  onCloseDurationPicker,
}: TaskFieldsProps) {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const icon = getTaskIcon(iconId);

  function dismissNameEditing() {
    if (isEditingName) {
      Keyboard.dismiss();
      onCommitNameEdit();
    }
  }

  return (
    <>
      <EditableTitle
        value={name}
        isEditing={isEditingName}
        draft={nameDraft}
        onChangeDraft={onChangeNameDraft}
        onStartEditing={onStartEditingName}
        onCommit={onCommitNameEdit}
        showError={showNameError}
        errorMessage="Task name can't be empty"
        placeholder={namePlaceholder}
        accessibilityLabel="Task name"
        editAccessibilityLabel="Edit task name"
      />

      <AccentChip
        accessibilityLabel="Edit task duration"
        onPress={() => {
          Keyboard.dismiss();
          dismissNameEditing();
          onOpenDurationPicker();
        }}
        style={styles.durationChip}
      >
        <Icon source="timer-sand" size={18} color={paperTheme.colors.primary} />
        <Text style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}>
          {formatDuration(durationSeconds)}
        </Text>
      </AccentChip>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose task icon"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          dismissNameEditing();
          onOpenPicker();
        }}
        style={[styles.iconPreview, { backgroundColor: paperTheme.colors.surface }]}
      >
        {icon && <Image testID="task-icon-preview" source={icon.source} style={styles.iconPreviewImage} />}
      </Pressable>

      {isPickerExpanded && (
        <Portal>
          <View style={styles.overlay} accessibilityViewIsModal>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close icon picker"
              onPress={onClosePicker}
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
              <IconPicker selectedIconId={iconId} onSelect={onSelectIcon} />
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
              onPress={onCloseDurationPicker}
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
    </>
  );
}

const styles = StyleSheet.create({
  durationChip: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  iconPreview: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 16,
  },
  iconPreviewImage: {
    width: 64,
    height: 64,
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
