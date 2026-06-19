/**
 * Pure helpers for working with a routine's weekly frequency — the set of
 * days (0=Sunday..6=Saturday) it repeats on. Provides day-name constants
 * and turns a frequency array into the natural-language or short labels
 * shown on routine cards, schedule rows, and accessibility labels.
 */

/** Full day names, Sunday-first, matching `Date.getDay()` (0=Sunday..6=Saturday). */
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Single-letter day labels, Sunday-first, for the frequency strip display. */
export const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Two-letter day abbreviations, Sunday-first, for the frequency picker buttons. */
export const DAY_ABBREVIATIONS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
export const WEEKDAYS = [1, 2, 3, 4, 5];
export const WEEKEND_DAYS = [0, 6];

function sortDays(frequency: number[]): number[] {
  return [...frequency].sort((a, b) => a - b);
}

function sameDays(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((day, index) => day === b[index]);
}

function joinWithAnd(items: string[]): string {
  if (items.length === 1) {
    return items[0];
  }
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/**
 * Formats a frequency as a full natural-language description, e.g.
 * "every day", "every weekday", "every Tuesday and Thursday". Used for
 * accessibility labels and as the fallback for combinations that don't have
 * a short label.
 */
export function formatFrequency(frequency: number[]): string {
  const sorted = sortDays(frequency);

  if (sorted.length === 0) {
    return 'never';
  }
  if (sameDays(sorted, ALL_DAYS)) {
    return 'every day';
  }
  if (sameDays(sorted, WEEKDAYS)) {
    return 'every weekday';
  }
  if (sameDays(sorted, WEEKEND_DAYS)) {
    return 'every weekend';
  }

  return `every ${joinWithAnd(sorted.map((day) => DAY_NAMES[day]))}`;
}

/**
 * Returns a short label for the frequency pill/card display, e.g. "Every
 * day", "Weekdays", "Weekends", "Mondays". Returns `null` for arbitrary
 * combinations that don't have a short label, signalling the caller should
 * render a day-by-day strip instead.
 */
export function getFrequencyLabel(frequency: number[]): string | null {
  const sorted = sortDays(frequency);

  if (sorted.length === 0) {
    return 'Never';
  }
  if (sameDays(sorted, ALL_DAYS)) {
    return 'Every day';
  }
  if (sameDays(sorted, WEEKDAYS)) {
    return 'Weekdays';
  }
  if (sameDays(sorted, WEEKEND_DAYS)) {
    return 'Weekends';
  }
  if (sorted.length === 1) {
    return `${DAY_NAMES[sorted[0]]}s`;
  }

  return null;
}
