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
      <HelperText
        type="error"
        visible={showError}
        importantForAccessibility={showError ? 'yes' : 'no-hide-descendants'}
      >
        {errorMessage}
      </HelperText>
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
