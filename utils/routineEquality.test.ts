import { areRoutinesEqual } from './routineEquality';
import type { Routine } from '../types/routine';

const baseRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [
    { id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' },
    { id: 'stretch', name: 'Stretch', durationSeconds: 600, icon: 'stretch' },
  ],
};

describe('areRoutinesEqual', () => {
  it('returns true for routines with identical fields and tasks', () => {
    const other: Routine = { ...baseRoutine, tasks: baseRoutine.tasks.map((task) => ({ ...task })) };

    expect(areRoutinesEqual(baseRoutine, other)).toBe(true);
  });

  it('returns false when the name differs', () => {
    expect(areRoutinesEqual(baseRoutine, { ...baseRoutine, name: 'Renamed' })).toBe(false);
  });

  it('returns false when the time differs', () => {
    expect(areRoutinesEqual(baseRoutine, { ...baseRoutine, time: '08:00' })).toBe(false);
  });

  it('returns false when the notificationMode differs', () => {
    expect(areRoutinesEqual(baseRoutine, { ...baseRoutine, notificationMode: 'manual' })).toBe(false);
  });

  it('returns false when a frequency entry differs', () => {
    expect(areRoutinesEqual(baseRoutine, { ...baseRoutine, frequency: [0, 1, 2, 3, 4, 5] })).toBe(false);
  });

  it('returns false when frequency order differs', () => {
    expect(areRoutinesEqual(baseRoutine, { ...baseRoutine, frequency: [1, 0, 2, 3, 4, 5, 6] })).toBe(false);
  });

  it('returns false when task order differs', () => {
    const reordered: Routine = { ...baseRoutine, tasks: [baseRoutine.tasks[1], baseRoutine.tasks[0]] };

    expect(areRoutinesEqual(baseRoutine, reordered)).toBe(false);
  });

  it('returns false when a task name differs', () => {
    const changed: Routine = {
      ...baseRoutine,
      tasks: [{ ...baseRoutine.tasks[0], name: 'Changed' }, baseRoutine.tasks[1]],
    };

    expect(areRoutinesEqual(baseRoutine, changed)).toBe(false);
  });

  it('returns false when a task duration differs', () => {
    const changed: Routine = {
      ...baseRoutine,
      tasks: [{ ...baseRoutine.tasks[0], durationSeconds: 60 }, baseRoutine.tasks[1]],
    };

    expect(areRoutinesEqual(baseRoutine, changed)).toBe(false);
  });

  it('returns false when a task icon differs', () => {
    const changed: Routine = {
      ...baseRoutine,
      tasks: [{ ...baseRoutine.tasks[0], icon: 'different-icon' }, baseRoutine.tasks[1]],
    };

    expect(areRoutinesEqual(baseRoutine, changed)).toBe(false);
  });

  it('returns false when a task is added', () => {
    const withExtraTask: Routine = {
      ...baseRoutine,
      tasks: [...baseRoutine.tasks, { id: 'new', name: 'New task', durationSeconds: 60, icon: 'check-mark' }],
    };

    expect(areRoutinesEqual(baseRoutine, withExtraTask)).toBe(false);
  });

  it('returns false when a task is removed', () => {
    const withFewerTasks: Routine = { ...baseRoutine, tasks: [baseRoutine.tasks[0]] };

    expect(areRoutinesEqual(baseRoutine, withFewerTasks)).toBe(false);
  });
});
