import type { Routine } from '../types/routine';

/**
 * Seeded into storage on first launch in development builds, so the app
 * has something to look at while other features are being built. Never
 * used in production.
 */
export const sampleRoutines: Routine[] = [
  {
    id: 'sample-morning-routine',
    name: 'Morning Routine',
    time: '07:00',
    recurrenceLabel: 'Every day',
    tasks: [
      { id: 'sample-make-bed', name: 'Make bed', durationMinutes: 5, icon: 'bed' },
      { id: 'sample-stretch', name: 'Stretch', durationMinutes: 5, icon: 'stretch' },
      { id: 'sample-brush-teeth-am', name: 'Brush teeth', durationMinutes: 5, icon: 'toothbrush' },
      { id: 'sample-shower', name: 'Shower', durationMinutes: 10, icon: 'shower' },
      { id: 'sample-get-dressed', name: 'Get dressed', durationMinutes: 5, icon: 'shirt' },
    ],
  },
  {
    id: 'sample-evening-routine',
    name: 'Evening Routine',
    time: '21:30',
    recurrenceLabel: 'Every day',
    tasks: [
      { id: 'sample-tidy-up', name: 'Tidy living room', durationMinutes: 10, icon: 'broom' },
      { id: 'sample-brush-teeth-pm', name: 'Brush teeth', durationMinutes: 5, icon: 'toothbrush' },
      { id: 'sample-skincare', name: 'Skincare', durationMinutes: 8, icon: 'skincare' },
      { id: 'sample-read', name: 'Read', durationMinutes: 10, icon: 'book' },
    ],
  },
];
