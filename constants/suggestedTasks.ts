/**
 * Curated list of preset tasks (name, duration, icon) shown on the add/edit
 * task screens to give users a quick starting point instead of filling in
 * every field from scratch — see `SuggestedTasks`. Icons reference ids from
 * `TASK_ICONS` in `./taskIcons`. Static and hand-picked rather than
 * generated or personalized, in keeping with the app's on-device-only,
 * no-tracking design (see CLAUDE.md).
 */

export interface SuggestedTask {
  name: string;
  durationSeconds: number;
  icon: string;
  category: string;
}

export const SUGGESTED_TASKS: SuggestedTask[] = [
  // Morning
  { name: 'Make bed', durationSeconds: 120, icon: 'bed', category: 'Morning' },
  { name: 'Stretch', durationSeconds: 300, icon: 'kneeling', category: 'Morning' },
  { name: 'Open the curtains', durationSeconds: 30, icon: 'sun', category: 'Morning' },

  // Hygiene
  { name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush', category: 'Hygiene' },
  { name: 'Shower', durationSeconds: 600, icon: 'shower', category: 'Hygiene' },
  { name: 'Moisturize', durationSeconds: 60, icon: 'lotion', category: 'Hygiene' },

  // Food & drink
  { name: 'Drink water', durationSeconds: 60, icon: 'water', category: 'Food & drink' },
  { name: 'Eat breakfast', durationSeconds: 900, icon: 'bowl', category: 'Food & drink' },
  { name: 'Make coffee', durationSeconds: 300, icon: 'coffee', category: 'Food & drink' },

  // Exercise & wellness
  { name: 'Meditate', durationSeconds: 600, icon: 'meditation', category: 'Exercise & wellness' },
  { name: 'Go for a walk', durationSeconds: 1200, icon: 'walking', category: 'Exercise & wellness' },
  { name: 'Workout', durationSeconds: 1800, icon: 'weights', category: 'Exercise & wellness' },

  // Chores
  { name: 'Tidy up', durationSeconds: 600, icon: 'broom', category: 'Chores' },
  { name: 'Wash the dishes', durationSeconds: 600, icon: 'plate', category: 'Chores' },
  { name: 'Take out the trash', durationSeconds: 120, icon: 'trash', category: 'Chores' },

  // Work & study
  { name: 'Read', durationSeconds: 1200, icon: 'book', category: 'Work & study' },
  { name: 'Check email', durationSeconds: 600, icon: 'email', category: 'Work & study' },
  { name: 'Plan the day', durationSeconds: 300, icon: 'calendar', category: 'Work & study' },

  // Relax & wellbeing
  { name: 'Journal', durationSeconds: 600, icon: 'memo', category: 'Relax & wellbeing' },
  { name: 'Listen to music', durationSeconds: 600, icon: 'music', category: 'Relax & wellbeing' },
  { name: 'Screen-free time', durationSeconds: 1800, icon: 'phone-off', category: 'Relax & wellbeing' },
];

export const SUGGESTED_TASK_CATEGORIES: string[] = [...new Set(SUGGESTED_TASKS.map((task) => task.category))];
