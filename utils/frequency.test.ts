import { ALL_DAYS, formatFrequency, getFrequencyLabel, WEEKDAYS, WEEKEND_DAYS } from './frequency';

describe('formatFrequency', () => {
  it('formats every day', () => {
    expect(formatFrequency(ALL_DAYS)).toBe('every day');
  });

  it('formats weekdays', () => {
    expect(formatFrequency(WEEKDAYS)).toBe('every weekday');
  });

  it('formats weekends', () => {
    expect(formatFrequency(WEEKEND_DAYS)).toBe('every weekend');
  });

  it('formats a single day', () => {
    expect(formatFrequency([0])).toBe('every Sunday');
    expect(formatFrequency([6])).toBe('every Saturday');
  });

  it('formats two arbitrary days', () => {
    expect(formatFrequency([2, 4])).toBe('every Tuesday and Thursday');
  });

  it('formats three or more arbitrary days', () => {
    expect(formatFrequency([1, 3, 5])).toBe('every Monday, Wednesday and Friday');
  });

  it('sorts unsorted input before formatting', () => {
    expect(formatFrequency([4, 2])).toBe('every Tuesday and Thursday');
  });

  it('formats an empty selection', () => {
    expect(formatFrequency([])).toBe('never');
  });
});

describe('getFrequencyLabel', () => {
  it('labels every day', () => {
    expect(getFrequencyLabel(ALL_DAYS)).toBe('Every day');
  });

  it('labels weekdays', () => {
    expect(getFrequencyLabel(WEEKDAYS)).toBe('Weekdays');
  });

  it('labels weekends', () => {
    expect(getFrequencyLabel(WEEKEND_DAYS)).toBe('Weekends');
  });

  it('labels a single day as its plural', () => {
    expect(getFrequencyLabel([0])).toBe('Sundays');
    expect(getFrequencyLabel([6])).toBe('Saturdays');
    expect(getFrequencyLabel([1])).toBe('Mondays');
  });

  it('labels an empty selection', () => {
    expect(getFrequencyLabel([])).toBe('Never');
  });

  it('returns null for an arbitrary combination with no short label', () => {
    expect(getFrequencyLabel([2, 4])).toBeNull();
    expect(getFrequencyLabel([1, 3, 5])).toBeNull();
  });
});
