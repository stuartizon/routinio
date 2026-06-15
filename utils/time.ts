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
 * Formats a duration given in minutes (which may be fractional, e.g. 1.5)
 * as a human-readable string, e.g. 5 -> "5 min", 1.5 -> "1 min 30 sec",
 * 0.5 -> "30 sec", 90 -> "1 hr 30 min".
 */
export function formatDuration(minutes: number): string {
  const totalSeconds = Math.round(minutes * 60);
  const hours = Math.floor(totalSeconds / 3600);
  const wholeMinutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts: string[] = [];
  if (hours > 0) {
    parts.push(`${hours} hr`);
  }
  if (wholeMinutes > 0) {
    parts.push(`${wholeMinutes} min`);
  }
  if (seconds > 0) {
    parts.push(`${seconds} sec`);
  }

  return parts.length > 0 ? parts.join(' ') : '0 sec';
}
