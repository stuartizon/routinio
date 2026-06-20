import { StyleSheet, View } from 'react-native';
import { IconButton, Text, TextInput, useTheme } from 'react-native-paper';

export interface EditableTitleProps {
  value: string;
  isEditing: boolean;
  draft: string;
  onChangeDraft: (text: string) => void;
  onStartEditing: () => void;
  onCommit: () => void;
  placeholder?: string;
  accessibilityLabel: string;
  editAccessibilityLabel: string;
}

/**
 * Tap-to-edit heading: renders `value` as a headline with a pencil button
 * until `isEditing` is true, then swaps to a `TextInput` bound to `draft`.
 * Used for the routine name on the create-routine screen. This component is
 * purely presentational and has no validation of its own — the caller
 * drives `isEditing`/`draft` and decides what to do with whatever's typed.
 */
export function EditableTitle({
  value,
  isEditing,
  draft,
  onChangeDraft,
  onStartEditing,
  onCommit,
  placeholder,
  accessibilityLabel,
  editAccessibilityLabel,
}: EditableTitleProps) {
  const paperTheme = useTheme();

  return (
    <View style={styles.nameRow}>
      {isEditing ? (
        <TextInput
          mode="flat"
          dense
          value={draft}
          onChangeText={onChangeDraft}
          onSubmitEditing={onCommit}
          onBlur={onCommit}
          placeholder={placeholder}
          placeholderTextColor={paperTheme.colors.outline}
          autoFocus
          accessibilityLabel={accessibilityLabel}
          style={styles.nameInput}
          contentStyle={paperTheme.fonts.headlineMedium}
        />
      ) : (
        <>
          <Text variant="headlineMedium" style={styles.nameText} numberOfLines={1}>
            {value}
          </Text>
          <IconButton
            icon="pencil"
            iconColor={paperTheme.colors.outline}
            accessibilityLabel={editAccessibilityLabel}
            onPress={onStartEditing}
          />
        </>
      )}
    </View>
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
});
