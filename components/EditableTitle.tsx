import { StyleSheet, View } from 'react-native';
import { HelperText, IconButton, Text, TextInput, useTheme } from 'react-native-paper';

export interface EditableTitleProps {
  value: string;
  isEditing: boolean;
  draft: string;
  onChangeDraft: (text: string) => void;
  onStartEditing: () => void;
  onCommit: () => void;
  showError: boolean;
  errorMessage: string;
  placeholder?: string;
  accessibilityLabel: string;
  editAccessibilityLabel: string;
}

/**
 * Tap-to-edit heading: renders `value` as a headline with a pencil button
 * until `isEditing` is true, then swaps to a `TextInput` bound to `draft`.
 * Used for the routine name on the routine detail screen. This component
 * is purely presentational — it doesn't own edit state or validation
 * itself; the caller drives `isEditing`/`draft` and decides what counts as
 * an error (passed in via `showError`/`errorMessage`).
 */
export function EditableTitle({
  value,
  isEditing,
  draft,
  onChangeDraft,
  onStartEditing,
  onCommit,
  showError,
  errorMessage,
  placeholder,
  accessibilityLabel,
  editAccessibilityLabel,
}: EditableTitleProps) {
  const paperTheme = useTheme();

  return (
    <>
      <View style={styles.nameRow}>
        {isEditing ? (
          <TextInput
            mode="flat"
            dense
            value={draft}
            onChangeText={onChangeDraft}
            onSubmitEditing={onCommit}
            onBlur={onCommit}
            error={showError}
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
      {showError && (
        <HelperText type="error" visible>
          {errorMessage}
        </HelperText>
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
});
