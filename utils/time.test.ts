import { formatTime } from './time';

describe('formatTime', () => {
  it('formats midnight as 12:00 AM', () => {
    expect(formatTime('00:00')).toBe('12:00 AM');
  });

  it('formats a morning time with leading zero hour', () => {
    expect(formatTime('07:00')).toBe('7:00 AM');
  });

  it('formats noon as 12:00 PM', () => {
    expect(formatTime('12:00')).toBe('12:00 PM');
  });

  it('formats an evening time', () => {
    expect(formatTime('21:30')).toBe('9:30 PM');
  });

  it('pads single-digit minutes', () => {
    expect(formatTime('09:05')).toBe('9:05 AM');
  });
});
