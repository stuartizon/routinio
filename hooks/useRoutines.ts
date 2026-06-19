import { useEffect, useState } from 'react';

import { loadRoutines, saveRoutines } from '../storage/routines';
import { sampleRoutines } from '../storage/sampleRoutines';
import type { Routine, Task } from '../types/routine';

/**
 * Owns all routine/task state for the app and keeps it persisted. Loads
 * routines from AsyncStorage once on mount; every mutation below updates
 * state and fires a `saveRoutines()` write as a side effect inside the
 * `setRoutines` updater (not awaited — persistence is best-effort and not
 * surfaced to the caller). Consumed via `RoutinesContext`
 * (`contexts/RoutinesContext.tsx`) rather than called directly in more than
 * one place in the tree.
 */

function createTaskId(): string {
  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function createRoutineId(): string {
  return `routine-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface UseRoutinesResult {
  routines: Routine[];
  isLoading: boolean;
  moveRoutine: (fromIndex: number, toIndex: number) => void;
  moveTask: (routineId: string, fromIndex: number, toIndex: number) => void;
  renameRoutine: (id: string, name: string) => void;
  updateRoutineSchedule: (id: string, updates: Partial<Pick<Routine, 'time' | 'frequency' | 'notificationMode'>>) => void;
  addRoutine: (input: Omit<Routine, 'id' | 'tasks'>) => Routine;
  updateTask: (
    routineId: string,
    taskId: string,
    updates: Partial<Pick<Task, 'name' | 'durationSeconds' | 'icon'>>,
  ) => void;
  addTask: (routineId: string, input: Omit<Task, 'id'>) => Task;
  deleteTask: (routineId: string, taskId: string) => void;
  deleteRoutine: (id: string) => void;
  resetNotificationModesToManual: () => void;
  loadSampleData: () => void;
}

export function useRoutines(): UseRoutinesResult {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      const loaded = await loadRoutines();

      if (isMounted) {
        setRoutines(loaded ?? []);
        setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  function moveRoutine(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) {
      return;
    }

    setRoutines((current) => {
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      saveRoutines(next);
      return next;
    });
  }

  function moveTask(routineId: string, fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) {
      return;
    }

    setRoutines((current) => {
      const next = current.map((routine) => {
        if (routine.id !== routineId) {
          return routine;
        }

        const tasks = [...routine.tasks];
        const [moved] = tasks.splice(fromIndex, 1);
        tasks.splice(toIndex, 0, moved);
        return { ...routine, tasks };
      });
      saveRoutines(next);
      return next;
    });
  }

  function renameRoutine(id: string, name: string) {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    setRoutines((current) => {
      const next = current.map((routine) =>
        routine.id === id ? { ...routine, name: trimmed } : routine,
      );
      saveRoutines(next);
      return next;
    });
  }

  function updateRoutineSchedule(id: string, updates: Partial<Pick<Routine, 'time' | 'frequency' | 'notificationMode'>>) {
    setRoutines((current) => {
      const next = current.map((routine) => (routine.id === id ? { ...routine, ...updates } : routine));
      saveRoutines(next);
      return next;
    });
  }

  function updateTask(
    routineId: string,
    taskId: string,
    updates: Partial<Pick<Task, 'name' | 'durationSeconds' | 'icon'>>,
  ) {
    setRoutines((current) => {
      const next = current.map((routine) => {
        if (routine.id !== routineId) {
          return routine;
        }

        const tasks = routine.tasks.map((task) =>
          task.id === taskId ? { ...task, ...updates } : task,
        );
        return { ...routine, tasks };
      });
      saveRoutines(next);
      return next;
    });
  }

  function addTask(routineId: string, input: Omit<Task, 'id'>): Task {
    const newTask: Task = {
      id: createTaskId(),
      ...input,
    };

    setRoutines((current) => {
      const next = current.map((routine) =>
        routine.id === routineId ? { ...routine, tasks: [...routine.tasks, newTask] } : routine,
      );
      saveRoutines(next);
      return next;
    });

    return newTask;
  }

  function deleteTask(routineId: string, taskId: string) {
    setRoutines((current) => {
      const next = current.map((routine) => {
        if (routine.id !== routineId) {
          return routine;
        }

        return { ...routine, tasks: routine.tasks.filter((task) => task.id !== taskId) };
      });
      saveRoutines(next);
      return next;
    });
  }

  function addRoutine(input: Omit<Routine, 'id' | 'tasks'>): Routine {
    const newRoutine: Routine = {
      id: createRoutineId(),
      ...input,
      tasks: [],
    };

    setRoutines((current) => {
      const next = [...current, newRoutine];
      saveRoutines(next);
      return next;
    });

    return newRoutine;
  }

  function deleteRoutine(id: string) {
    setRoutines((current) => {
      const next = current.filter((routine) => routine.id !== id);
      saveRoutines(next);
      return next;
    });
  }

  /**
   * Forces every routine's `notificationMode` to `'manual'`. Called when
   * notification permission is denied, so a routine's displayed mode never
   * implies it can notify when it actually can't — see
   * docs/adr/0008-local-notifications-not-alarms.md.
   */
  function resetNotificationModesToManual() {
    setRoutines((current) => {
      const next = current.map((routine) =>
        routine.notificationMode !== 'manual'
          ? { ...routine, notificationMode: 'manual' as const }
          : routine,
      );
      saveRoutines(next);
      return next;
    });
  }

  /** Dev-only helper: overwrites all persisted routines with `sampleRoutines`. */
  function loadSampleData() {
    setRoutines(sampleRoutines);
    saveRoutines(sampleRoutines);
  }

  return {
    routines,
    isLoading,
    moveRoutine,
    moveTask,
    renameRoutine,
    updateRoutineSchedule,
    addRoutine,
    updateTask,
    addTask,
    deleteTask,
    deleteRoutine,
    resetNotificationModesToManual,
    loadSampleData,
  };
}
