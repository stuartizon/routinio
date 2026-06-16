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
