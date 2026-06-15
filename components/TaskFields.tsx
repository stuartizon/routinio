import * as Haptics from 'expo-haptics';
import { Image, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { HelperText, IconButton, Portal, Text, TextInput, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getTaskIcon } from '../constants/taskIcons';
import { DurationStepper } from './DurationStepper';
import { IconPicker } from './IconPicker';

export { DURATION_STEP_MINUTES, MIN_DURATION_MINUTES } from './DurationStepper';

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
  durationMinutes: number;
  onDecreaseDuration: () => void;
  onIncreaseDuration: () => void;
}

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
  durationMinutes,
  onDecreaseDuration,
  onIncreaseDuration,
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
      <View style={styles.nameRow}>
        {isEditingName ? (
          <TextInput
            mode="flat"
            dense
            value={nameDraft}
            onChangeText={onChangeNameDraft}
            onSubmitEditing={onCommitNameEdit}
            onBlur={onCommitNameEdit}
            error={showNameError}
            placeholder={namePlaceholder}
            placeholderTextColor={paperTheme.colors.outline}
            autoFocus
            accessibilityLabel="Task name"
            style={styles.nameInput}
            contentStyle={paperTheme.fonts.headlineMedium}
          />
        ) : (
          <>
            <Text variant="headlineMedium" style={styles.nameText} numberOfLines={1}>
              {name}
            </Text>
            <IconButton
              icon="pencil"
              iconColor={paperTheme.colors.outline}
              accessibilityLabel="Edit task name"
              onPress={onStartEditingName}
            />
          </>
        )}
      </View>
      <HelperText
        type="error"
        visible={showNameError}
        importantForAccessibility={showNameError ? 'yes' : 'no-hide-descendants'}
      >
        Task name can&apos;t be empty
      </HelperText>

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

      <DurationStepper
        durationMinutes={durationMinutes}
        onDecrease={() => {
          dismissNameEditing();
          onDecreaseDuration();
        }}
        onIncrease={() => {
          dismissNameEditing();
          onIncreaseDuration();
        }}
      />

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
                style={[styles.pickerHandle, { backgroundColor: paperTheme.colors.surfaceVariant }]}
                importantForAccessibility="no-hide-descendants"
              />
              <IconPicker selectedIconId={iconId} onSelect={onSelectIcon} />
            </View>
          </View>
        </Portal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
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
  pickerHandle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: 8,
  },
});
