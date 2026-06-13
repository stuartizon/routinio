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
