import type { Routine } from '../types/routine';

/**
 * Seeded into storage on first launch in development builds, so the app
 * has something to look at while other features are being built. Never
 * used in production.
 *
 * Deliberately covers a few UI edge cases: an empty routine, a routine with
 * many tasks (scrolling), a routine/task names long enough to wrap or
 * truncate, a long recurrence label, midnight/noon times, and very short
 * (0 min) and very long (>1 hr) task durations.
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
    id: 'sample-late-night-wind-down',
    name: 'Late Night Wind-Down',
    time: '00:00',
    recurrenceLabel: 'Every day',
    tasks: [],
  },
  {
    id: 'sample-saturday-cleaning-day',
    name: 'Saturday Cleaning Day',
    time: '10:00',
    recurrenceLabel: 'Saturdays',
    tasks: [
      { id: 'sample-strip-beds', name: 'Strip and remake beds', durationMinutes: 10, icon: 'bed' },
      { id: 'sample-sweep-mop-kitchen', name: 'Sweep and mop the kitchen', durationMinutes: 20, icon: 'broom' },
      { id: 'sample-vacuum-living-room', name: 'Vacuum the living room', durationMinutes: 15, icon: 'broom' },
      { id: 'sample-wash-dishes', name: 'Wash the dishes', durationMinutes: 15, icon: 'dishes' },
      { id: 'sample-laundry-wash', name: 'Do a load of laundry', durationMinutes: 45, icon: 'laundry' },
      { id: 'sample-laundry-fold', name: 'Fold and put away laundry', durationMinutes: 15, icon: 'shirt' },
      { id: 'sample-wipe-bathroom', name: 'Wipe down the bathroom', durationMinutes: 10, icon: 'soap' },
      { id: 'sample-water-plants', name: 'Water the plants', durationMinutes: 5, icon: 'plant' },
      { id: 'sample-walk-dog', name: 'Take the dog for a walk', durationMinutes: 30, icon: 'dog' },
      { id: 'sample-grocery-list', name: "Write next week's grocery list", durationMinutes: 5, icon: 'pencil' },
      { id: 'sample-grocery-shopping', name: 'Grocery shopping', durationMinutes: 60, icon: 'shopping' },
      { id: 'sample-pack-lunches', name: 'Pack lunches for the week', durationMinutes: 20, icon: 'backpack' },
      { id: 'sample-pay-bills', name: 'Pay household bills', durationMinutes: 15, icon: 'laptop' },
      { id: 'sample-tidy-check', name: 'Quick tidy check of every room', durationMinutes: 0, icon: 'check-mark' },
      { id: 'sample-deep-clean-garage', name: 'Deep clean the garage', durationMinutes: 90, icon: 'broom' },
    ],
  },
  {
    id: 'sample-self-care-errands',
    name: 'Saturday Morning Self-Care, Errands and Catch-Up Routine',
    time: '12:00',
    recurrenceLabel: 'First Saturday of the month',
    tasks: [
      {
        id: 'sample-condition-hair',
        name: 'Deep condition and detangle hair before washing',
        durationMinutes: 25,
        icon: 'skincare',
      },
      {
        id: 'sample-reorganize-bookshelf',
        name: "Reorganize the bookshelf and donate books we don't want anymore",
        durationMinutes: 40,
        icon: 'book',
      },
      {
        id: 'sample-thank-you-cards',
        name: 'Write thank-you cards for birthday gifts',
        durationMinutes: 15,
        icon: 'pencil',
      },
    ],
  },
];
