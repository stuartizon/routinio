import type { Routine, Task } from '../types/routine';

/**
 * Pure dirty-check for the routine edit-mode draft (see
 * docs/adr/0012-routine-edit-mode-draft-session.md). Used to decide
 * whether backing out of edit mode needs a discard confirmation, or can
 * silently return to view mode because nothing actually changed.
 */

function areTasksEqual(a: Task, b: Task): boolean {
  return a.id === b.id && a.name === b.name && a.durationSeconds === b.durationSeconds && a.icon === b.icon;
}

/** Field-by-field, order-sensitive comparison of two routines (including their tasks). */
export function areRoutinesEqual(a: Routine, b: Routine): boolean {
  if (
    a.name !== b.name ||
    a.time !== b.time ||
    a.notificationMode !== b.notificationMode ||
    a.frequency.length !== b.frequency.length ||
    a.tasks.length !== b.tasks.length
  ) {
    return false;
  }

  return (
    a.frequency.every((day, index) => day === b.frequency[index]) &&
    a.tasks.every((task, index) => areTasksEqual(task, b.tasks[index]))
  );
}
