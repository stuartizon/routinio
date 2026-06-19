/**
 * Core domain types for Routinio: a `Routine` is a named, scheduled group
 * of `Task`s. These are the shapes persisted via `storage/routines.ts` and
 * owned by `useRoutines()` — changing a field here is a data migration
 * concern, not just a type change.
 */

/**
 * How a routine notifies the user at its scheduled time: `'manual'` (no
 * notification), `'notification'` (a local notification is scheduled — see
 * `notifications/routineNotifications.ts`), or `'alarm'`, a reserved mode
 * for a future true-alarm capability that currently behaves like
 * `'manual'` (see docs/adr/0008-local-notifications-not-alarms.md).
 */
export type NotificationMode = 'manual' | 'notification' | 'alarm';

export interface Task {
  id: string;
  name: string;
  /** Always a multiple of 5 (smallest increment the UI allows). */
  durationSeconds: number;
  /** Icon id from constants/taskIcons, e.g. "toothbrush" */
  icon: string;
}

export interface Routine {
  id: string;
  name: string;
  /** 24-hour time of day in "HH:mm" format, e.g. "07:00" */
  time: string;
  /** Days of the week the routine repeats on: 0=Sunday..6=Saturday, sorted ascending */
  frequency: number[];
  notificationMode: NotificationMode;
  tasks: Task[];
}
