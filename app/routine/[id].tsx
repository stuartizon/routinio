import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Appbar, Divider, HelperText, Icon, IconButton, Text, TextInput, useTheme } from 'react-native-paper';

import { formatTime } from '../../utils/time';
import { useRoutinesContext } from '../../contexts/RoutinesContext';

export default function RoutineDetail() {
  const paperTheme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines, renameRoutine } = useRoutinesContext();
  const routine = routines.find((candidate) => candidate.id === id);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const isNameDraftEmpty = nameDraft.trim().length === 0;

  const totalMinutes = routine?.tasks.reduce((total, task) => total + task.durationMinutes, 0) ?? 0;
  const taskLabel = routine?.tasks.length === 1 ? 'task' : 'tasks';

  function startEditingName() {
    if (!routine) {
      return;
    }
    setNameDraft(routine.name);
    setIsEditingName(true);
  }

  function commitNameEdit() {
    if (!routine || isNameDraftEmpty) {
      return;
    }
    renameRoutine(routine.id, nameDraft);
    setIsEditingName(false);
  }

  function handleBack() {
    if (isEditingName) {
      if (isNameDraftEmpty) {
        setIsEditingName(false);
      } else {
        commitNameEdit();
      }
    }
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
        <Appbar.BackAction onPress={handleBack} />
      </Appbar.Header>
      {routine && (
        <View style={styles.content}>
          <View style={styles.nameRow}>
            {isEditingName ? (
              <TextInput
                mode="flat"
                dense
                value={nameDraft}
                onChangeText={setNameDraft}
                onSubmitEditing={commitNameEdit}
                onBlur={commitNameEdit}
                error={isNameDraftEmpty}
                autoFocus
                accessibilityLabel="Routine name"
                style={styles.nameInput}
                contentStyle={paperTheme.fonts.headlineMedium}
              />
            ) : (
              <>
                <Text variant="headlineMedium" style={styles.nameText} numberOfLines={1}>
                  {routine.name}
                </Text>
                <IconButton icon="pencil" accessibilityLabel="Edit routine name" onPress={startEditingName} />
              </>
            )}
          </View>
          {isEditingName && isNameDraftEmpty && (
            <HelperText type="error" visible>
              Routine name can&apos;t be empty
            </HelperText>
          )}
          <View style={[styles.detail, styles.timeRow]}>
            <Icon source="alarm" size={16} color={paperTheme.colors.onSurfaceVariant} />
            <Text variant="bodyMedium" style={styles.timeText}>
              {formatTime(routine.time)} · {routine.recurrenceLabel}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Divider style={styles.summaryDivider} />
            <Text
              variant="bodyMedium"
              style={[styles.summaryText, { color: paperTheme.colors.onSurfaceVariant }]}
            >
              {routine.tasks.length} {taskLabel} · {totalMinutes} min total
            </Text>
            <Divider style={styles.summaryDivider} />
          </View>
          <View style={[styles.taskList, { backgroundColor: paperTheme.colors.surface }]}>
            {routine.tasks.map((task, index) => (
              <View key={task.id}>
                <View style={styles.taskRow}>
                  <Text variant="titleMedium">{task.name}</Text>
                  <Text variant="bodySmall" style={styles.detail}>
                    {task.durationMinutes} min
                  </Text>
                </View>
                {index < routine.tasks.length - 1 && <Divider style={styles.taskDivider} />}
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
  },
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
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  summaryDivider: {
    flex: 1,
  },
  summaryText: {
    marginHorizontal: 12,
  },
  taskList: {
    marginTop: 16,
    borderRadius: 28,
  },
  taskRow: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  taskDivider: {
    marginHorizontal: 16,
  },
});
