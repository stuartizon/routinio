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
