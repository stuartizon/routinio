/**
 * Pure helpers for the time formats used across the app: converting between
 * the 24-hour "HH:mm" strings a routine's scheduled time is stored as and
 * the 12-hour clock parts the time picker UI works with, plus formatting
 * durations/countdowns for task editing and the run screen.
 */

/**
 * Formats a 24-hour "HH:mm" time string as a 12-hour clock time with AM/PM,
 * e.g. "07:00" -> "7:00 AM", "21:30" -> "9:30 PM".
 */
export function formatTime(time: string): string {
  const [hoursStr, minutesStr] = time.split(':');
  const hours = Number(hoursStr);

  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = minutesStr.padStart(2, '0');

  return `${displayHours}:${displayMinutes} ${period}`;
}

/**
 * Splits a 24-hour "HH:mm" time string into 12-hour clock parts, e.g.
 * "21:30" -> { hour12: 9, minute: 30, period: "PM" }.
 */
export function parseTime(time: string): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  const [hoursStr, minutesStr] = time.split(':');
  const hours = Number(hoursStr);

  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;

  return { hour12, minute: Number(minutesStr), period };
}

/**
 * Combines 12-hour clock parts into a 24-hour "HH:mm" time string, e.g.
 * (9, 30, "PM") -> "21:30". Inverse of `parseTime`.
 */
export function formatTime24(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  const hours24 = (hour12 % 12) + (period === 'PM' ? 12 : 0);

  return `${String(hours24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Formats a duration in seconds as a MM:SS countdown string, e.g.
 * 125 -> "2:05", 0 -> "0:00", 3661 -> "61:01".
 */
export function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Formats a duration given in seconds as a human-readable string, e.g.
 * 300 -> "5 min", 30 -> "30 sec", 90 -> "1 min 30 sec",
 * 5400 -> "1 hr 30 min".
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const wholeMinutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const parts: string[] = [];
  if (hours > 0) {
    parts.push(`${hours} hr`);
  }
  if (wholeMinutes > 0) {
    parts.push(`${wholeMinutes} min`);
  }
  if (remainingSeconds > 0) {
    parts.push(`${remainingSeconds} sec`);
  }

  return parts.length > 0 ? parts.join(' ') : '0 sec';
}
