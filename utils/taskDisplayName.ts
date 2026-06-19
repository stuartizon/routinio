import type { Task } from '../types/routine';

/**
 * Resolves the name to show for a task wherever it's displayed read-only
 * (task list rows, the run screen) — task names have no validation on
 * entry, so a blank or whitespace-only name falls back to a placeholder
 * label rather than rendering empty.
 */
export function getTaskDisplayName(task: Task): string {
  return task.name.trim().length === 0 ? '(Untitled task)' : task.name;
}
