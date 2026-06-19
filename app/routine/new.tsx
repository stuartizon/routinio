import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, Button, Dialog, Portal, Text, useTheme } from 'react-native-paper';

import { EditableTitle } from '../../components/EditableTitle';
import { TimeFrequencyRow } from '../../components/TimeFrequencyRow';
import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../hooks/useNavigationBarColor';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';
import type { NotificationMode } from '../../types/routine';
import { ALL_DAYS } from '../../utils/frequency';

const DEFAULT_ROUTINE_TIME = '08:00';
const DEFAULT_ROUTINE_FREQUENCY = ALL_DAYS;

/**
 * Create-routine screen: name, schedule, and notification mode, with
 * unsaved-changes protection on back/discard via a confirmation dialog.
 * All fields are local draft state until "Save routine" calls `addRoutine`
 * — nothing is persisted while editing here. `userHasChangedNotificationMode`
 * tracks whether the user has explicitly touched the toggle, so the
 * permission-denied default (forcing `'manual'`) doesn't keep overriding a
 * choice they already made if permission is re-checked after that.
 */
export default function NewRoutine() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { addRoutine } = useRoutinesContext();
  const notificationPermission = useNotificationPermission();
  const userHasChangedNotificationMode = useRef(false);

  const [isEditingName, setIsEditingName] = useState(true);
  const [nameDraft, setNameDraft] = useState('');
  const [hasTouchedName, setHasTouchedName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [isDiscardDialogVisible, setIsDiscardDialogVisible] = useState(false);
  const [timeDraft, setTimeDraft] = useState(DEFAULT_ROUTINE_TIME);
  const [frequencyDraft, setFrequencyDraft] = useState<number[]>(DEFAULT_ROUTINE_FREQUENCY);
  const [notificationModeDraft, setNotificationModeDraft] = useState<NotificationMode>('notification');
  const [isTimeSheetOpen, setIsTimeSheetOpen] = useState(false);
  const [isFrequencySheetOpen, setIsFrequencySheetOpen] = useState(false);

  useEffect(() => {
    if (notificationPermission === false && !userHasChangedNotificationMode.current) {
      setNotificationModeDraft('manual');
    }
  }, [notificationPermission]);
  const isNameDraftEmpty = nameDraft.trim().length === 0;
  useNavigationBarColor((isTimeSheetOpen || isFrequencySheetOpen) ? paperTheme.colors.surface : paperTheme.colors.background);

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

  function handleSave(destination: 'routine' | 'home' = 'routine') {
    if (isSaveDisabled) {
      return;
    }
    const routine = addRoutine({
      name: effectiveName,
      time: timeDraft,
      frequency: frequencyDraft,
      notificationMode: notificationModeDraft,
    });
    router.replace(destination === 'home' ? '/' : `/routine/${routine.id}`);
  }

  function handleBack() {
    if (isDiscardDialogVisible) {
      setIsDiscardDialogVisible(false);
      return;
    }
    if (isTimeSheetOpen) {
      setIsTimeSheetOpen(false);
      return;
    }
    if (isFrequencySheetOpen) {
      setIsFrequencySheetOpen(false);
      return;
    }
    if (isEditingName && !isNameDraftEmpty) {
      commitNameEdit();
    }
    setIsDiscardDialogVisible(true);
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
          placeholder="e.g. Morning routine"
          accessibilityLabel="Routine name"
          editAccessibilityLabel="Edit routine name"
        />
        <View style={styles.scheduleRow}>
          <TimeFrequencyRow
            time={timeDraft}
            frequency={frequencyDraft}
            notificationMode={notificationModeDraft}
            notificationPermission={notificationPermission}
            onChangeNotificationMode={(mode) => {
              userHasChangedNotificationMode.current = true;
              setNotificationModeDraft(mode);
              setIsTimeSheetOpen(false);
              setIsFrequencySheetOpen(false);
            }}
            onChangeTime={setTimeDraft}
            onChangeFrequency={setFrequencyDraft}
            isTimeOpen={isTimeSheetOpen}
            onTimeOpen={() => setIsTimeSheetOpen(true)}
            onTimeClose={() => setIsTimeSheetOpen(false)}
            isFrequencyOpen={isFrequencySheetOpen}
            onFrequencyOpen={() => setIsFrequencySheetOpen(true)}
            onFrequencyClose={() => setIsFrequencySheetOpen(false)}
          />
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
            onPress={() => handleSave()}
            disabled={isSaveDisabled}
          >
            Save routine
          </Button>
        </View>
      </View>
      <Portal>
        <Dialog visible={isDiscardDialogVisible} onDismiss={() => setIsDiscardDialogVisible(false)}>
          <Dialog.Title>Discard changes?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">Your changes haven&apos;t been saved.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsDiscardDialogVisible(false)}>Cancel</Button>
            <Button onPress={() => router.back()}>Discard</Button>
            <Button onPress={() => handleSave('home')} disabled={isSaveDisabled}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  scheduleRow: {
    flexDirection: 'row',
    marginTop: 16,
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
