import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, Image, ScrollView, StyleSheet, View } from 'react-native';
import {
  Appbar,
  Button,
  Dialog,
  Icon,
  IconButton,
  Portal,
  Text,
  useTheme,
} from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getTaskIcon } from '../../../constants/taskIcons';
import { useRoutinesContext } from '../../../contexts/RoutinesContext';
import { useNavigationBarColor } from '../../../hooks/useNavigationBarColor';
import { useRoutineRunner } from '../../../hooks/useRoutineRunner';
import { getRoutineDisplayName } from '../../../utils/routineDisplayName';
import { getTaskDisplayName } from '../../../utils/taskDisplayName';
import { formatCountdown } from '../../../utils/time';

/**
 * Run screen: hosts both the running and complete phases of
 * `useRoutineRunner` in place, per
 * docs/adr/0009-run-screen-single-route-in-place-phases.md. Renders `null`
 * if the routine isn't found or has no tasks — the only caller (the
 * detail screen's run FAB, see docs/adr/0015-unified-run-add-fab.md) is
 * expected not to navigate here in that case, this is just a defensive
 * fallback. A placeholder empty routine is passed to `useRoutineRunner`
 * while the real `routine` is still resolving, since hooks can't be called
 * conditionally.
 */
export default function RunRoutine() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { routines } = useRoutinesContext();
  const routine = routines.find((r) => r.id === id);
  useNavigationBarColor(paperTheme.colors.background);

  const [isStopDialogVisible, setIsStopDialogVisible] = useState(false);

  const runner = useRoutineRunner(routine ?? { id: '', name: '', time: '00:00', frequency: [], notificationMode: 'manual', tasks: [] });

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (runner.phase === 'complete') {
        router.back();
      } else {
        setIsStopDialogVisible(true);
      }
      return true;
    });
    return () => subscription.remove();
  });

  if (!routine || routine.tasks.length === 0) {
    return null;
  }

  const progress = runner.results.length / runner.totalTasks;
  const timerLabel = runner.isOvertime
    ? `+${formatCountdown(runner.overtimeSeconds)}`
    : formatCountdown(runner.secondsRemaining);
  const timerColor = runner.isOvertime ? paperTheme.colors.error : paperTheme.colors.onBackground;
  const icon = getTaskIcon(runner.currentTask.icon);

  function handleStop() {
    setIsStopDialogVisible(false);
    router.back();
  }

  if (runner.phase === 'complete') {
    return (
      <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
        <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
          <Appbar.Content title={getRoutineDisplayName(routine)} />
        </Appbar.Header>
        <ScrollView
          contentContainerStyle={styles.completeContent}
        >
          <Icon
            source="check-circle-outline"
            size={64}
            color={paperTheme.colors.primary}
          />
          <Text variant="headlineSmall" style={styles.completeTitle}>
            Routine complete
          </Text>
          <View style={styles.resultList}>
            {routine.tasks.map((task, index) => {
              const result = runner.results[index];
              const taskIcon = getTaskIcon(task.icon);
              const isCompleted = result?.outcome === 'completed';
              const isSkipped = result?.outcome === 'skipped';
              const isOvertime = isCompleted && result.actualSeconds > task.durationSeconds;
              const timeLabel = isCompleted
                ? `${formatCountdown(result.actualSeconds)} / ${formatCountdown(task.durationSeconds)}`
                : 'Skipped';

              let timeColor: string;
              if (isSkipped) {
                timeColor = paperTheme.colors.onSurfaceVariant;
              } else if (isOvertime) {
                timeColor = paperTheme.colors.error;
              } else {
                timeColor = paperTheme.colors.onSurfaceVariant;
              }

              return (
                <View key={task.id} style={styles.resultRow}>
                  <View style={[styles.resultIcon, isSkipped && styles.skippedDim]}>
                    {taskIcon && (
                      <Image source={taskIcon.source} style={styles.resultIconImage} accessible={false} />
                    )}
                  </View>
                  <Text
                    variant="bodyLarge"
                    style={[styles.resultName, isSkipped && styles.skippedDim, isSkipped && styles.skippedName]}
                    numberOfLines={1}
                  >
                    {getTaskDisplayName(task)}
                  </Text>
                  <Text
                    variant="bodyMedium"
                    style={[styles.resultTime, { color: timeColor }, isSkipped && styles.skippedDim]}
                  >
                    {timeLabel}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
        <View style={[styles.doneBar, { paddingBottom: 16 + insets.bottom }]}>
          <Button
            mode="contained"
            style={styles.doneButton}
            onPress={() => router.back()}
          >
            Done
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <View style={styles.taskContent}>
        {runner.totalTasks > 1 && (
          <View style={styles.progressOuter}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress * 100}%`, backgroundColor: paperTheme.colors.primary },
                ]}
              />
            </View>
          </View>
        )}
        <View style={styles.iconWrapper}>
          {icon && (
            <Image
              source={icon.source}
              style={styles.taskIcon}
              accessible={false}
            />
          )}
        </View>
        <Text variant="titleLarge" style={styles.taskName}>
          {getTaskDisplayName(runner.currentTask)}
        </Text>
        <Text
          variant="displayMedium"
          style={[styles.timer, { color: timerColor }]}
          accessibilityLabel={`${timerLabel} remaining`}
          accessibilityLiveRegion="assertive"
        >
          {timerLabel}
        </Text>
        <Text
          variant="labelLarge"
          style={[styles.pausedLabel, { opacity: runner.isPaused ? 1 : 0, color: paperTheme.colors.onSurfaceVariant }]}
          accessibilityElementsHidden={!runner.isPaused}
          importantForAccessibility={runner.isPaused ? 'yes' : 'no'}
        >
          Paused
        </Text>
        <View style={styles.controls}>
          <IconButton
            icon={runner.isPaused ? 'play' : 'pause'}
            size={40}
            accessibilityLabel={runner.isPaused ? 'Resume' : 'Pause'}
            onPress={runner.isPaused ? runner.resume : runner.pause}
          />
          <IconButton
            icon="check"
            size={40}
            mode="contained"
            accessibilityLabel="Mark task complete"
            onPress={runner.complete}
          />
          <IconButton
            icon="skip-next"
            size={40}
            accessibilityLabel="Skip task"
            onPress={runner.skip}
          />
        </View>
      </View>

      <View style={[styles.closeRow, { paddingTop: insets.top }]}>
        <Appbar.Action
          icon="close"
          accessibilityLabel="Stop routine"
          rippleColor="transparent"
          onPress={() => setIsStopDialogVisible(true)}
        />
      </View>

      <Portal>
        <Dialog visible={isStopDialogVisible} onDismiss={() => setIsStopDialogVisible(false)}>
          <Dialog.Title>Stop routine?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">Your progress will be lost.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setIsStopDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleStop} textColor={paperTheme.colors.error}>Stop</Button>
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
  closeRow: {
    flexDirection: 'row',
  },
  progressOuter: {
    width: '100%',
    paddingBottom: 80,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.12)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  taskContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskIcon: {
    width: 80,
    height: 80,
  },
  taskName: {
    textAlign: 'center',
  },
  timer: {
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  pausedLabel: {
    textAlign: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingTop: 8,
  },
  completeContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    gap: 8,
  },
  completeTitle: {
    marginTop: 8,
    marginBottom: 16,
  },
  resultList: {
    width: '100%',
    gap: 12,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resultIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultIconImage: {
    width: 28,
    height: 28,
  },
  resultName: {
    flex: 1,
  },
  skippedDim: {
    opacity: 0.4,
  },
  skippedName: {
    textDecorationLine: 'line-through',
  },
  resultTime: {
    textAlign: 'right',
  },
  doneBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  doneButton: {
    width: '100%',
  },
});
