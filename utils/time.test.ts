import { formatDuration, formatTime } from './time';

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

describe('formatDuration', () => {
  it('formats whole minutes', () => {
    expect(formatDuration(300)).toBe('5 min');
  });

  it('formats a single minute', () => {
    expect(formatDuration(60)).toBe('1 min');
  });

  it('formats less than a minute as seconds', () => {
    expect(formatDuration(30)).toBe('30 sec');
  });

  it('formats a minute-and-a-half with both units', () => {
    expect(formatDuration(90)).toBe('1 min 30 sec');
  });

  it('formats zero as zero seconds', () => {
    expect(formatDuration(0)).toBe('0 sec');
  });

  it('formats exactly one hour', () => {
    expect(formatDuration(3600)).toBe('1 hr');
  });

  it('formats hours and minutes', () => {
    expect(formatDuration(5400)).toBe('1 hr 30 min');
  });

  it('formats hours, minutes and seconds', () => {
    expect(formatDuration(3690)).toBe('1 hr 1 min 30 sec');
  });

  it('formats hours and seconds without minutes', () => {
    expect(formatDuration(3630)).toBe('1 hr 30 sec');
  });

  it('formats multiple hours', () => {
    expect(formatDuration(7200)).toBe('2 hr');
  });
});
