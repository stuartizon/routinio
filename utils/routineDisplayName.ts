import type { Routine } from '../types/routine';

/**
 * Resolves the name to show for a routine wherever it's displayed read-only
 * (the home screen list, the detail screen's view mode, the run screen) —
 * routine names have no validation on entry, so a blank or whitespace-only
 * name falls back to a placeholder label rather than rendering empty.
 */
export function getRoutineDisplayName(routine: Routine): string {
  return routine.name.trim().length === 0 ? '(Untitled routine)' : routine.name;
}
