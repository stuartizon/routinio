import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NestableDraggableFlatList } from 'react-native-draggable-flatlist';
import { Divider, Surface, Text, useTheme } from 'react-native-paper';

import type { Task } from '../types/routine';
import { getDisplayIndex } from '../utils/dragReorder';
import { formatDuration } from '../utils/time';
import { EmptyTaskList } from './EmptyTaskList';
import { TaskRow } from './TaskRow';

interface RoutineTaskListProps {
  tasks: Task[];
  editable: boolean;
  emptyHint: string;
  onEditTask?: (taskId: string) => void;
  onMoveTask: (fromIndex: number, toIndex: number) => void;
  onRequestDeleteTask?: (taskId: string) => void;
}

/**
 * Task count/duration summary plus the task list (or empty state), shared
 * by the routine detail screen's view/edit modes (`app/routine/[id].tsx`)
 * and the create-routine screen (`app/routine/new.tsx`). Must be rendered
 * inside an ancestor `NestableScrollContainer` (see
 * docs/adr/0014-single-page-scroll-for-routine-detail.md) — this component
 * only renders the `NestableDraggableFlatList` itself, not the surrounding
 * scroll container, so callers can place it on the same page-level scroll
 * as their own name/schedule fields. Reordering and the per-row edit/drag
 * controls only render when `editable` is true (see `TaskRow`); `[id].tsx`
 * renders one instance of this component unconditionally across its own
 * view/edit mode toggle (passing a varying `editable`), so the same
 * `TaskRow`s persist across that toggle rather than remounting — see
 * docs/adr/0011-unified-task-list-for-view-and-edit-modes.md. Pressing a
 * row's delete control only calls `onRequestDeleteTask` — it shows no
 * confirmation of its own, since the caller's hardware-back handling needs
 * to know about a pending delete confirmation, so that dialog (and the id
 * it's keyed by) stays owned by the caller instead of living in here.
 */
export function RoutineTaskList({
  tasks,
  editable,
  emptyHint,
  onEditTask,
  onMoveTask,
  onRequestDeleteTask,
}: RoutineTaskListProps) {
  const paperTheme = useTheme();
  const [dragIndices, setDragIndices] = useState<{ from: number; to: number } | null>(null);

  const totalSeconds = tasks.reduce((total, task) => total + task.durationSeconds, 0);
  const taskLabel = tasks.length === 1 ? 'task' : 'tasks';

  return (
    <>
      <View style={styles.summaryRow}>
        <Divider style={styles.summaryDivider} />
        {tasks.length > 0 && (
          <>
            <Text
              variant="bodyMedium"
              style={[styles.summaryText, { color: paperTheme.colors.onSurfaceVariant }]}
            >
              {`${tasks.length} ${taskLabel} · ${formatDuration(totalSeconds)} total`}
            </Text>
            <Divider style={styles.summaryDivider} />
          </>
        )}
      </View>
      {tasks.length === 0 ? (
        <EmptyTaskList hint={emptyHint} />
      ) : (
        <Surface
          elevation={1}
          style={[styles.taskListSurface, { backgroundColor: paperTheme.colors.background }]}
        >
          <NestableDraggableFlatList
            data={tasks}
            keyExtractor={(task) => task.id}
            renderItem={({ item, getIndex, drag, isActive }) => {
              const index = getIndex();
              const lastIndex = tasks.length - 1;

              let isFirst = index === 0;
              let isLast = index === lastIndex;

              if (isActive) {
                isFirst = false;
                isLast = false;
              } else if (dragIndices && index !== undefined) {
                const displayIndex = getDisplayIndex(index, dragIndices.from, dragIndices.to);
                isFirst = displayIndex === 0;
                isLast = displayIndex === lastIndex;
              }

              return (
                <TaskRow
                  task={item}
                  editable={editable}
                  onEdit={editable ? () => onEditTask?.(item.id) : undefined}
                  onDrag={editable ? drag : undefined}
                  isActive={isActive}
                  isFirst={isFirst}
                  isLast={isLast}
                  onMoveUp={editable ? () => index !== undefined && onMoveTask(index, index - 1) : undefined}
                  onMoveDown={editable ? () => index !== undefined && onMoveTask(index, index + 1) : undefined}
                  onDelete={editable ? () => onRequestDeleteTask?.(item.id) : undefined}
                />
              );
            }}
            onDragBegin={(index) => setDragIndices({ from: index, to: index })}
            onPlaceholderIndexChange={(to) => setDragIndices((current) => (current ? { ...current, to } : current))}
            onDragEnd={({ from, to }) => {
              onMoveTask(from, to);
              setDragIndices(null);
            }}
            animationConfig={{ stiffness: 400 }}
          />
        </Surface>
      )}
    </>
  );
}

const styles = StyleSheet.create({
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
  taskListSurface: {
    marginTop: 16,
    borderRadius: 28,
  },
});
