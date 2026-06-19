import { useEffect, useReducer } from 'react';

import type { Routine, Task } from '../types/routine';

/**
 * Owns all timer and session state for the run screen
 * (`app/routine/[id]/run.tsx`) — see
 * docs/adr/0009-run-screen-single-route-in-place-phases.md for the design
 * this implements. Ticks once per second; once a task's countdown reaches
 * zero it counts up as overtime instead of auto-advancing — the user must
 * always call `complete()` or `skip()` to move on. State is in-memory only
 * and is not persisted, so backgrounding/killing the app mid-run loses
 * progress by design (a run is a live session, not a record).
 */

/** Outcome recorded for one task once the user completes or skips it. */
export type TaskResult =
  | { outcome: 'completed'; plannedSeconds: number; actualSeconds: number }
  | { outcome: 'skipped'; plannedSeconds: number; secondsElapsed: number };

/** `'running'` while stepping through tasks; `'complete'` once every task has a result. */
export type RunPhase = 'running' | 'complete';

export interface UseRoutineRunnerResult {
  currentTask: Task;
  taskIndex: number;
  totalTasks: number;
  secondsRemaining: number;
  overtimeSeconds: number;
  isOvertime: boolean;
  isPaused: boolean;
  phase: RunPhase;
  results: TaskResult[];
  pause(): void;
  resume(): void;
  complete(): void;
  skip(): void;
}

type State = {
  taskIndex: number;
  secondsRemaining: number;
  overtimeSeconds: number;
  isPaused: boolean;
  phase: RunPhase;
  results: TaskResult[];
};

type Action =
  | { type: 'TICK' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'COMPLETE' }
  | { type: 'SKIP' };

function elapsedSeconds(state: State, task: Task): number {
  return task.durationSeconds - state.secondsRemaining + state.overtimeSeconds;
}

function advanceTask(state: State, result: TaskResult, tasks: Task[]): State {
  const results = [...state.results, result];
  if (state.taskIndex === tasks.length - 1) {
    return { ...state, phase: 'complete', results };
  }
  const nextTask = tasks[state.taskIndex + 1];
  return {
    ...state,
    taskIndex: state.taskIndex + 1,
    secondsRemaining: nextTask.durationSeconds,
    overtimeSeconds: 0,
    isPaused: false,
    results,
  };
}

function createReducer(tasks: Task[]) {
  return function reducer(state: State, action: Action): State {
    if (state.phase === 'complete') return state;

    switch (action.type) {
      case 'TICK': {
        if (state.isPaused) return state;
        if (state.secondsRemaining > 0) {
          return { ...state, secondsRemaining: state.secondsRemaining - 1 };
        }
        return { ...state, overtimeSeconds: state.overtimeSeconds + 1 };
      }
      case 'PAUSE':
        return { ...state, isPaused: true };
      case 'RESUME':
        return { ...state, isPaused: false };
      case 'COMPLETE': {
        const task = tasks[state.taskIndex];
        const result: TaskResult = {
          outcome: 'completed',
          plannedSeconds: task.durationSeconds,
          actualSeconds: elapsedSeconds(state, task),
        };
        return advanceTask(state, result, tasks);
      }
      case 'SKIP': {
        const task = tasks[state.taskIndex];
        const result: TaskResult = {
          outcome: 'skipped',
          plannedSeconds: task.durationSeconds,
          secondsElapsed: elapsedSeconds(state, task),
        };
        return advanceTask(state, result, tasks);
      }
    }
  };
}

/**
 * Drives one run of `routine` through its tasks in order. Assumes
 * `routine.tasks` is non-empty — callers (the run screen's entry point)
 * must not navigate here for an empty routine.
 */
export function useRoutineRunner(routine: Routine): UseRoutineRunnerResult {
  const { tasks } = routine;

  const [state, dispatch] = useReducer(
    (state: State, action: Action) => createReducer(tasks)(state, action),
    {
      taskIndex: 0,
      secondsRemaining: tasks[0].durationSeconds,
      overtimeSeconds: 0,
      isPaused: false,
      phase: 'running' as RunPhase,
      results: [],
    },
  );

  useEffect(() => {
    const id = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(id);
  }, []);

  return {
    currentTask: tasks[state.taskIndex],
    taskIndex: state.taskIndex,
    totalTasks: tasks.length,
    secondsRemaining: state.secondsRemaining,
    overtimeSeconds: state.overtimeSeconds,
    isOvertime: state.overtimeSeconds > 0,
    isPaused: state.isPaused,
    phase: state.phase,
    results: state.results,
    pause: () => dispatch({ type: 'PAUSE' }),
    resume: () => dispatch({ type: 'RESUME' }),
    complete: () => dispatch({ type: 'COMPLETE' }),
    skip: () => dispatch({ type: 'SKIP' }),
  };
}
