import { formatCountdown, formatDuration, formatTime, formatTime24, parseTime } from './time';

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

describe('parseTime', () => {
  it('parses midnight as 12 AM', () => {
    expect(parseTime('00:00')).toEqual({ hour12: 12, minute: 0, period: 'AM' });
  });

  it('parses a morning time', () => {
    expect(parseTime('07:30')).toEqual({ hour12: 7, minute: 30, period: 'AM' });
  });

  it('parses noon as 12 PM', () => {
    expect(parseTime('12:00')).toEqual({ hour12: 12, minute: 0, period: 'PM' });
  });

  it('parses an evening time', () => {
    expect(parseTime('21:30')).toEqual({ hour12: 9, minute: 30, period: 'PM' });
  });
});

describe('formatTime24', () => {
  it('formats 12 AM as midnight', () => {
    expect(formatTime24(12, 0, 'AM')).toBe('00:00');
  });

  it('formats a morning time', () => {
    expect(formatTime24(7, 30, 'AM')).toBe('07:30');
  });

  it('formats 12 PM as noon', () => {
    expect(formatTime24(12, 0, 'PM')).toBe('12:00');
  });

  it('formats an evening time', () => {
    expect(formatTime24(9, 30, 'PM')).toBe('21:30');
  });

  it('round-trips with parseTime', () => {
    const { hour12, minute, period } = parseTime('21:30');
    expect(formatTime24(hour12, minute, period)).toBe('21:30');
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

describe('formatCountdown', () => {
  it('formats zero as 0:00', () => {
    expect(formatCountdown(0)).toBe('0:00');
  });

  it('formats sub-minute values with a zero minutes prefix', () => {
    expect(formatCountdown(59)).toBe('0:59');
  });

  it('formats exactly one minute', () => {
    expect(formatCountdown(60)).toBe('1:00');
  });

  it('pads seconds to two digits', () => {
    expect(formatCountdown(125)).toBe('2:05');
  });

  it('expresses large values in minutes without an hours component', () => {
    expect(formatCountdown(3661)).toBe('61:01');
  });
});
