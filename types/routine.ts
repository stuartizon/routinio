export interface Task {
  id: string;
  name: string;
  durationMinutes: number;
  /** Optional emoji shown next to the task, e.g. "🪥" */
  emoji?: string;
}

export interface Routine {
  id: string;
  name: string;
  /** 24-hour time of day in "HH:mm" format, e.g. "07:00" */
  time: string;
  /** Free-text description of how often the routine repeats, e.g. "Every day" */
  recurrenceLabel: string;
  tasks: Task[];
}
