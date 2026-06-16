import type { Routine } from '../types/routine';

/**
 * Seeded into storage on first launch in development builds, so the app
 * has something to look at while other features are being built. Never
 * used in production.
 *
 * Deliberately covers a few UI edge cases: an empty routine, a routine with
 * many tasks (scrolling), a routine/task names long enough to wrap or
 * truncate, midnight/noon times, and very short (0 min) and very long
 * (>1 hr) task durations.
 */
export const sampleRoutines: Routine[] = [
  {
    id: 'sample-morning-routine',
    name: 'Morning Routine',
    time: '07:00',
    frequency: [0, 1, 2, 3, 4, 5, 6],
    notificationMode: 'notification',
    tasks: [
      { id: 'sample-make-bed', name: 'Make bed', durationSeconds: 300, icon: 'bed' },
      { id: 'sample-stretch', name: 'Stretch', durationSeconds: 300, icon: 'kneeling' },
      { id: 'sample-brush-teeth-am', name: 'Brush teeth', durationSeconds: 300, icon: 'toothbrush' },
      { id: 'sample-shower', name: 'Shower', durationSeconds: 600, icon: 'shower' },
      { id: 'sample-get-dressed', name: 'Get dressed', durationSeconds: 300, icon: 't-shirt' },
    ],
  },
  {
    id: 'sample-late-night-wind-down',
    name: 'Late Night Wind-Down',
    time: '00:00',
    frequency: [0, 1, 2, 3, 4, 5, 6],
    notificationMode: 'notification',
    tasks: [],
  },
  {
    id: 'sample-saturday-cleaning-day',
    name: 'Saturday Cleaning Day',
    time: '10:00',
    frequency: [6],
    notificationMode: 'notification',
    tasks: [
      { id: 'sample-strip-beds', name: 'Strip and remake beds', durationSeconds: 600, icon: 'bed' },
      { id: 'sample-sweep-mop-kitchen', name: 'Mop the kitchen', durationSeconds: 1200, icon: 'bucket' },
      { id: 'sample-vacuum-living-room', name: 'Vacuum the living room', durationSeconds: 900, icon: 'broom' },
      { id: 'sample-wash-dishes', name: 'Wash the dishes', durationSeconds: 900, icon: 'plate' },
      { id: 'sample-laundry-wash', name: 'Do a load of laundry', durationSeconds: 2700, icon: 'laundry' },
      { id: 'sample-laundry-fold', name: 'Fold and put away laundry', durationSeconds: 900, icon: 't-shirt' },
      { id: 'sample-wipe-bathroom', name: 'Wipe down the bathroom', durationSeconds: 600, icon: 'sponge' },
      { id: 'sample-water-plants', name: 'Water the plants', durationSeconds: 300, icon: 'potted-plant' },
      { id: 'sample-walk-dog', name: 'Take the dog for a walk', durationSeconds: 1800, icon: 'dog' },
      { id: 'sample-grocery-list', name: "Write next week's grocery list", durationSeconds: 300, icon: 'pencil' },
      { id: 'sample-grocery-shopping', name: 'Grocery shopping', durationSeconds: 3600, icon: 'shopping' },
      { id: 'sample-pack-lunches', name: 'Pack lunches for the week', durationSeconds: 1200, icon: 'backpack' },
      { id: 'sample-pay-bills', name: 'Pay household bills', durationSeconds: 900, icon: 'dollar-bill' },
      { id: 'sample-tidy-check', name: 'Quick tidy check of every room', durationSeconds: 0, icon: 'eye' },
      { id: 'sample-deep-clean-garage', name: 'Deep clean the garage', durationSeconds: 5400, icon: 'soap' },
    ],
  },
  {
    id: 'sample-self-care-errands',
    name: 'Sunday Morning Self-Care, Errands and Catch-Up Routine',
    time: '12:00',
    frequency: [0],
    notificationMode: 'notification',
    tasks: [
      {
        id: 'sample-condition-hair',
        name: 'Deep condition and detangle hair before washing',
        durationSeconds: 1500,
        icon: 'lotion',
      },
      {
        id: 'sample-reorganize-bookshelf',
        name: "Reorganize the bookshelf and donate books we don't want anymore",
        durationSeconds: 2400,
        icon: 'book',
      },
      {
        id: 'sample-thank-you-cards',
        name: 'Write thank-you cards for birthday gifts',
        durationSeconds: 900,
        icon: 'pencil',
      },
    ],
  },
];
