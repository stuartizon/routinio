import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
import { Appbar, FAB, Snackbar, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyTaskList } from '../components/EmptyTaskList';
import { RoutineCard } from '../components/RoutineCard';
import { useRoutinesContext } from '../contexts/RoutinesContext';
import { useNavigationBarColor } from '../hooks/useNavigationBarColor';
import { useNotificationPermission } from '../hooks/useNotificationPermission';

/**
 * Home screen: "My Routines" list. Shows an empty state when there are no
 * routines, otherwise a drag-to-reorder list of `RoutineCard`s with a
 * banner if notification permission is denied. The dev-only "Load sample
 * data" action (`__DEV__` only) overwrites real persisted data with
 * `sampleRoutines` — never shown in production builds.
 */
export default function Home() {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();
  useNavigationBarColor(paperTheme.colors.background);
  const router = useRouter();
  const { routines, isLoading, moveRoutine, loadSampleData } = useRoutinesContext();
  const notificationPermission = useNotificationPermission();
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.Content title="My Routines" />
        {__DEV__ && (
          <Appbar.Action icon="database-import" accessibilityLabel="Load sample data" onPress={loadSampleData} />
        )}
        <Appbar.Action icon="information-outline" accessibilityLabel="About" onPress={() => router.push('/about')} />
      </Appbar.Header>
      {!isLoading && routines.length === 0 ? (
        <View style={StyleSheet.absoluteFillObject}>
          <EmptyTaskList
            title="No routines yet"
            hint="Tap the + button to add your first routine."
          />
        </View>
      ) : (
        <DraggableFlatList
          data={routines}
          keyExtractor={(routine) => routine.id}
          containerStyle={styles.list}
          style={styles.list}
          ListHeaderComponent={
            notificationPermission === false ? (
              <Text variant="bodySmall" style={styles.permissionBanner}>
                Notifications are disabled — enable them in Settings to receive routine reminders.
              </Text>
            ) : null
          }
          renderItem={({ item, getIndex, drag, isActive }) => {
            const index = getIndex();

            return (
              <ScaleDecorator>
                <RoutineCard
                  routine={item}
                  onPress={() => router.push(`/routine/${item.id}`)}
                  onPlay={() => router.push(`/routine/${item.id}/run`)}
                  onPlayDisabled={() => setSnackbarVisible(true)}
                  onDrag={drag}
                  isActive={isActive}
                  isFirst={index === 0}
                  isLast={index === routines.length - 1}
                  onMoveUp={() => index !== undefined && moveRoutine(index, index - 1)}
                  onMoveDown={() => index !== undefined && moveRoutine(index, index + 1)}
                />
              </ScaleDecorator>
            );
          }}
          onDragEnd={({ from, to }) => moveRoutine(from, to)}
          // Default spring (damping 20, mass 0.2, stiffness 100) is overdamped and
          // takes ~1s to settle; raising stiffness brings it close to critically
          // damped so the dropped card settles in ~200ms with no added bounce.
          animationConfig={{ stiffness: 400 }}
          // 44 = 16dp FAB margin + half of its 56dp height, so the FAB
          // visually overlaps the last routine rather than sitting flush
          // against it; insets.bottom keeps it clear of system nav buttons.
          contentContainerStyle={[styles.listContent, { paddingBottom: 44 + insets.bottom }]}
        />
      )}
      <FAB
        icon="plus"
        accessibilityLabel="Add routine"
        style={[styles.fab, { bottom: 16 + insets.bottom }]}
        onPress={() => router.push('/routine/new')}
      />
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        Add tasks to this routine first
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: 12,
  },
  fab: {
    position: 'absolute',
    right: 24,
  },
  permissionBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    opacity: 0.6,
  },
});
