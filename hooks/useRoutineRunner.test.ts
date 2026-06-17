import { act, renderHook } from '@testing-library/react-native';

import { useRoutineRunner } from './useRoutineRunner';
import type { Routine } from '../types/routine';

const twoTaskRoutine: Routine = {
  id: 'r1',
  name: 'Morning',
  time: '07:00',
  frequency: [1, 2, 3, 4, 5],
  notificationMode: 'manual',
  tasks: [
    { id: 't1', name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' },
    { id: 't2', name: 'Floss', durationSeconds: 60, icon: 'floss' },
  ],
};

const singleTaskRoutine: Routine = {
  ...twoTaskRoutine,
  tasks: [{ id: 't1', name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' }],
};

const threeTaskRoutine: Routine = {
  ...twoTaskRoutine,
  tasks: [
    { id: 't1', name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' },
    { id: 't2', name: 'Floss', durationSeconds: 60, icon: 'floss' },
    { id: 't3', name: 'Mouthwash', durationSeconds: 30, icon: 'mouthwash' },
  ],
};

async function advance(ms: number) {
  await act(async () => { jest.advanceTimersByTime(ms); });
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useRoutineRunner', () => {
  describe('initial state', () => {
    it('starts on the first task', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      expect(result.current.currentTask).toEqual(twoTaskRoutine.tasks[0]);
      expect(result.current.taskIndex).toBe(0);
      expect(result.current.totalTasks).toBe(2);
    });

    it('initialises the timer to the first task duration', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      expect(result.current.secondsRemaining).toBe(120);
      expect(result.current.overtimeSeconds).toBe(0);
      expect(result.current.isOvertime).toBe(false);
    });

    it('starts unpaused in the running phase with no results', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      expect(result.current.isPaused).toBe(false);
      expect(result.current.phase).toBe('running');
      expect(result.current.results).toEqual([]);
    });
  });

  describe('timer countdown', () => {
    it('decrements secondsRemaining each second', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(3_000);

      expect(result.current.secondsRemaining).toBe(117);
    });

    it('does not go below zero', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(120_000);

      expect(result.current.secondsRemaining).toBe(0);
      expect(result.current.overtimeSeconds).toBe(0);
      expect(result.current.isOvertime).toBe(false);
    });

    it('counts overtime seconds once the task duration has elapsed', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(121_000);

      expect(result.current.secondsRemaining).toBe(0);
      expect(result.current.overtimeSeconds).toBe(1);
      expect(result.current.isOvertime).toBe(true);
    });

    it('continues incrementing overtime seconds after the task duration has elapsed', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(125_000);

      expect(result.current.overtimeSeconds).toBe(5);
    });
  });

  describe('pause and resume', () => {
    it('pausing stops the countdown', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(10_000);
      await act(async () => { result.current.pause(); });
      await advance(10_000);

      expect(result.current.secondsRemaining).toBe(110);
      expect(result.current.isPaused).toBe(true);
    });

    it('pausing stops overtime from incrementing', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(123_000);
      await act(async () => { result.current.pause(); });
      await advance(10_000);

      expect(result.current.overtimeSeconds).toBe(3);
    });

    it('completing a task while paused unpauses the next task', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await act(async () => { result.current.pause(); });
      await act(async () => { result.current.complete(); });

      expect(result.current.isPaused).toBe(false);
    });

    it('skipping a task while paused unpauses the next task', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await act(async () => { result.current.pause(); });
      await act(async () => { result.current.skip(); });

      expect(result.current.isPaused).toBe(false);
    });

    it('resuming restarts the countdown from where it paused', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(10_000);
      await act(async () => { result.current.pause(); });
      await act(async () => { result.current.resume(); });
      await advance(5_000);

      expect(result.current.secondsRemaining).toBe(105);
      expect(result.current.isPaused).toBe(false);
    });
  });

  describe('complete', () => {
    it('advances to the next task', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await act(async () => { result.current.complete(); });

      expect(result.current.currentTask).toEqual(twoTaskRoutine.tasks[1]);
      expect(result.current.taskIndex).toBe(1);
    });

    it('resets the timer to the next task duration', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(30_000);
      await act(async () => { result.current.complete(); });

      expect(result.current.secondsRemaining).toBe(60);
      expect(result.current.overtimeSeconds).toBe(0);
      expect(result.current.isOvertime).toBe(false);
    });

    it('records the actual time taken', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(30_000);
      await act(async () => { result.current.complete(); });

      expect(result.current.results).toEqual([
        { outcome: 'completed', plannedSeconds: 120, actualSeconds: 30 },
      ]);
    });

    it('records actual time including overtime', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(125_000);
      await act(async () => { result.current.complete(); });

      expect(result.current.results).toEqual([
        { outcome: 'completed', plannedSeconds: 120, actualSeconds: 125 },
      ]);
    });

    it('transitions to complete phase on the last task', async () => {
      const { result } = await renderHook(() => useRoutineRunner(singleTaskRoutine));

      await act(async () => { result.current.complete(); });

      expect(result.current.phase).toBe('complete');
    });

    it('records the result of the last task when completing', async () => {
      const { result } = await renderHook(() => useRoutineRunner(singleTaskRoutine));

      await advance(60_000);
      await act(async () => { result.current.complete(); });

      expect(result.current.results).toEqual([
        { outcome: 'completed', plannedSeconds: 120, actualSeconds: 60 },
      ]);
    });

    it('accumulates results across multiple tasks', async () => {
      const { result } = await renderHook(() => useRoutineRunner(threeTaskRoutine));

      await advance(100_000);
      await act(async () => { result.current.complete(); });
      await advance(45_000);
      await act(async () => { result.current.complete(); });

      expect(result.current.results).toEqual([
        { outcome: 'completed', plannedSeconds: 120, actualSeconds: 100 },
        { outcome: 'completed', plannedSeconds: 60, actualSeconds: 45 },
      ]);
    });

    it('does nothing once the session is complete', async () => {
      const { result } = await renderHook(() => useRoutineRunner(singleTaskRoutine));

      await act(async () => { result.current.complete(); });
      await act(async () => { result.current.complete(); });

      expect(result.current.results).toHaveLength(1);
      expect(result.current.phase).toBe('complete');
    });
  });

  describe('skip', () => {
    it('advances to the next task', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await act(async () => { result.current.skip(); });

      expect(result.current.currentTask).toEqual(twoTaskRoutine.tasks[1]);
      expect(result.current.taskIndex).toBe(1);
    });

    it('resets the timer to the next task duration', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(30_000);
      await act(async () => { result.current.skip(); });

      expect(result.current.secondsRemaining).toBe(60);
      expect(result.current.overtimeSeconds).toBe(0);
    });

    it('records how many seconds had elapsed when skipped', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(30_000);
      await act(async () => { result.current.skip(); });

      expect(result.current.results).toEqual([
        { outcome: 'skipped', plannedSeconds: 120, secondsElapsed: 30 },
      ]);
    });

    it('records seconds elapsed including overtime when skipped', async () => {
      const { result } = await renderHook(() => useRoutineRunner(twoTaskRoutine));

      await advance(125_000);
      await act(async () => { result.current.skip(); });

      expect(result.current.results).toEqual([
        { outcome: 'skipped', plannedSeconds: 120, secondsElapsed: 125 },
      ]);
    });

    it('transitions to complete phase on the last task', async () => {
      const { result } = await renderHook(() => useRoutineRunner(singleTaskRoutine));

      await act(async () => { result.current.skip(); });

      expect(result.current.phase).toBe('complete');
    });

    it('records the result of the last task when skipping', async () => {
      const { result } = await renderHook(() => useRoutineRunner(singleTaskRoutine));

      await advance(15_000);
      await act(async () => { result.current.skip(); });

      expect(result.current.results).toEqual([
        { outcome: 'skipped', plannedSeconds: 120, secondsElapsed: 15 },
      ]);
    });

    it('accumulates mixed results across multiple tasks', async () => {
      const { result } = await renderHook(() => useRoutineRunner(threeTaskRoutine));

      await advance(100_000);
      await act(async () => { result.current.complete(); });
      await advance(10_000);
      await act(async () => { result.current.skip(); });

      expect(result.current.results).toEqual([
        { outcome: 'completed', plannedSeconds: 120, actualSeconds: 100 },
        { outcome: 'skipped', plannedSeconds: 60, secondsElapsed: 10 },
      ]);
    });
  });
});
