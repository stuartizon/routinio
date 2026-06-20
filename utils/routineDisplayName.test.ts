import { getRoutineDisplayName } from './routineDisplayName';
import type { Routine } from '../types/routine';

const baseRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'manual',
  tasks: [],
};

describe('getRoutineDisplayName', () => {
  it('returns the routine name when it is non-empty', () => {
    expect(getRoutineDisplayName(baseRoutine)).toBe('Morning Routine');
  });

  it('returns "(Untitled routine)" when the name is an empty string', () => {
    expect(getRoutineDisplayName({ ...baseRoutine, name: '' })).toBe('(Untitled routine)');
  });

  it('returns "(Untitled routine)" when the name is only whitespace', () => {
    expect(getRoutineDisplayName({ ...baseRoutine, name: '   ' })).toBe('(Untitled routine)');
  });
});
