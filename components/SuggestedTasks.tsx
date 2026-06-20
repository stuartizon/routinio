import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TouchableRipple, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getTaskIcon } from '../constants/taskIcons';
import { SUGGESTED_TASK_CATEGORIES, SUGGESTED_TASKS, type SuggestedTask } from '../constants/suggestedTasks';
import { formatDuration } from '../utils/time';

// Breathing room below the last row, on top of the device's bottom safe-area
// inset — without adding insets.bottom, the last suggestion is rendered
// behind the Android system nav bar/gesture area.
const LIST_BOTTOM_BREATHING_ROOM = 24;

interface SuggestedTasksProps {
  onSelect: (task: SuggestedTask) => void;
}

/**
 * Scrollable, categorized list of preset tasks (name, icon, duration) from
 * `SUGGESTED_TASKS`/`SUGGESTED_TASK_CATEGORIES`. Rendered below the
 * duration control on `TaskEditorScreen` to fill the otherwise-empty space
 * and give users a quick starting point instead of filling in every field
 * from scratch. A fixed, low-emphasis "Suggestions" header (deliberately
 * smaller/dimmer than the category headers below it) plus muted icon/text
 * on every row keep the list from reading as tasks already in the
 * routine. Purely presentational — tapping a row hands the chosen task to
 * `onSelect`; the add/edit task screens decide what that does with the
 * values (apply them and navigate back).
 */
export function SuggestedTasks({ onSelect }: SuggestedTasksProps) {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Text variant="labelSmall" style={[styles.header, { color: paperTheme.colors.outline }]}>
        Suggestions
      </Text>
      <ScrollView contentContainerStyle={{ paddingBottom: LIST_BOTTOM_BREATHING_ROOM + insets.bottom }}>
        {SUGGESTED_TASK_CATEGORIES.map((category) => (
          <View key={category}>
            <Text variant="titleSmall" style={[styles.categoryHeader, { color: paperTheme.colors.onSurfaceVariant }]}>
              {category}
            </Text>
            {SUGGESTED_TASKS.filter((task) => task.category === category).map((task) => {
              const icon = getTaskIcon(task.icon);
              const duration = formatDuration(task.durationSeconds);
              return (
                <TouchableRipple
                  key={task.name}
                  borderless
                  accessibilityRole="button"
                  accessibilityLabel={`${task.name} suggestion, ${duration}`}
                  rippleColor={paperTheme.colors.primaryContainer}
                  onPress={() => onSelect(task)}
                  style={styles.row}
                >
                  <View style={styles.rowContent}>
                    {icon && <Image source={icon.source} style={[styles.icon, styles.mutedIcon]} />}
                    <Text variant="bodyMedium" style={[styles.name, { color: paperTheme.colors.outline }]}>
                      {task.name}
                    </Text>
                    <Text variant="bodySmall" style={{ color: paperTheme.colors.outline }}>
                      {duration}
                    </Text>
                  </View>
                </TouchableRipple>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  categoryHeader: {
    marginTop: 16,
    marginBottom: 4,
  },
  row: {
    borderRadius: 8,
  },
  rowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  icon: {
    width: 24,
    height: 24,
  },
  // Suggestion rows mute their icon/name (this style plus the `outline`
  // text color above) so they read as lower-emphasis presets rather than
  // tasks already committed to the routine, which use full-opacity icons
  // and `titleMedium` text — see TaskRow.
  mutedIcon: {
    opacity: 0.45,
  },
  name: {
    flex: 1,
  },
});
