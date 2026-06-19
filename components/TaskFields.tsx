import * as Haptics from 'expo-haptics';
import { Image, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { HelperText, Icon, Portal, Text, TextInput, TouchableRipple, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getTaskIcon } from '../constants/taskIcons';
import { formatDuration } from '../utils/time';
import { DurationPicker } from './DurationPicker';
import { IconPicker } from './IconPicker';

// Expands the touch target of the duration control without affecting its
// visual size, since hitSlop doesn't take up layout space — matches the
// hitSlop TimeFrequencyRow uses for the equivalent controls on the edit
// routine screen.
const CONTROL_HIT_SLOP = { top: 10, left: 10, bottom: 10, right: 10 };

interface TaskFieldsProps {
  name: string;
  onChangeName: (text: string) => void;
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
 * bottom-sheet pickers. Both screens are only ever reached from the routine
 * detail screen's edit mode, so the name field is a plain always-editable
 * `TextInput` (no separate view/pencil toggle), the same reasoning the
 * routine name field on the routine detail screen uses — see
 * docs/adr/0010-routine-view-edit-split.md. Purely controlled/presentational:
 * all editing state (which picker is open, etc.) is owned by the caller and
 * passed in, so this component has no state of its own beyond what's needed
 * to render.
 */
export function TaskFields({
  name,
  onChangeName,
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

  return (
    <>
      <TextInput
        mode="flat"
        dense
        value={name}
        onChangeText={onChangeName}
        error={showNameError}
        placeholder={namePlaceholder}
        placeholderTextColor={paperTheme.colors.outline}
        accessibilityLabel="Task name"
        style={styles.nameInput}
        contentStyle={paperTheme.fonts.headlineMedium}
      />
      {showNameError && (
        <HelperText type="error" visible>
          Task name can&apos;t be empty
        </HelperText>
      )}

      <TouchableRipple
        borderless
        accessibilityRole="button"
        accessibilityLabel="Edit task duration"
        rippleColor={paperTheme.colors.primaryContainer}
        hitSlop={CONTROL_HIT_SLOP}
        style={styles.durationControl}
        onPress={() => {
          Keyboard.dismiss();
          onOpenDurationPicker();
        }}
      >
        <View style={styles.durationContent}>
          <Icon source="timer-sand" size={18} color={paperTheme.colors.primary} />
          <Text style={[paperTheme.fonts.labelLarge, { color: paperTheme.colors.primary }]}>
            {formatDuration(durationSeconds)}
          </Text>
        </View>
      </TouchableRipple>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose task icon"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          Keyboard.dismiss();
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
  nameInput: {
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
