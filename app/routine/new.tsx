import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, Button, Icon, Text, useTheme } from 'react-native-paper';

import { EditableTitle } from '../../components/EditableTitle';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { formatTime } from '../../utils/time';

const DEFAULT_ROUTINE_TIME = '08:00';
const DEFAULT_ROUTINE_RECURRENCE_LABEL = 'Every day';

export default function NewRoutine() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { addRoutine } = useRoutinesContext();

  const [isEditingName, setIsEditingName] = useState(true);
  const [nameDraft, setNameDraft] = useState('');
  const [hasTouchedName, setHasTouchedName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const isNameDraftEmpty = nameDraft.trim().length === 0;

  const effectiveName = isEditingName && !isNameDraftEmpty ? nameDraft.trim() : draftName;
  const isSaveDisabled = effectiveName.length === 0 || (isEditingName && isNameDraftEmpty);
  const showNameError = isEditingName && isNameDraftEmpty && hasTouchedName;

  function startEditingName() {
    setNameDraft(draftName);
    setIsEditingName(true);
  }

  function commitNameEdit() {
    if (isNameDraftEmpty) {
      setHasTouchedName(true);
      return;
    }
    setDraftName(nameDraft.trim());
    setIsEditingName(false);
  }

  function handleChangeNameDraft(text: string) {
    setNameDraft(text);
    setHasTouchedName(true);
  }

  function handleSave() {
    if (isSaveDisabled) {
      return;
    }
    const routine = addRoutine({
      name: effectiveName,
      time: DEFAULT_ROUTINE_TIME,
      recurrenceLabel: DEFAULT_ROUTINE_RECURRENCE_LABEL,
    });
    router.replace(`/routine/${routine.id}`);
  }

  function handleBack() {
    router.back();
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  });

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={handleBack} rippleColor="transparent" />
      </Appbar.Header>
      <View style={styles.content}>
        <EditableTitle
          value={draftName}
          isEditing={isEditingName}
          draft={nameDraft}
          onChangeDraft={handleChangeNameDraft}
          onStartEditing={startEditingName}
          onCommit={commitNameEdit}
          showError={showNameError}
          errorMessage="Routine name can't be empty"
          placeholder="e.g. Morning Routine"
          accessibilityLabel="Routine name"
          editAccessibilityLabel="Edit routine name"
        />
        <View style={[styles.detail, styles.timeRow]}>
          <Icon source="alarm" size={16} color={paperTheme.colors.onSurfaceVariant} />
          <Text variant="bodyMedium" style={styles.timeText}>
            {formatTime(DEFAULT_ROUTINE_TIME)} · {DEFAULT_ROUTINE_RECURRENCE_LABEL}
          </Text>
        </View>
        <View style={styles.actionsRow}>
          <Button
            mode="outlined"
            buttonColor={paperTheme.colors.surface}
            style={styles.actionButton}
            onPress={() => router.back()}
          >
            Discard
          </Button>
          <Button
            mode="contained"
            style={styles.actionButton}
            onPress={handleSave}
            disabled={isSaveDisabled}
          >
            Save Routine
          </Button>
        </View>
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
  detail: {
    marginTop: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  timeText: {
    marginLeft: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  actionButton: {
    flex: 1,
  },
});
