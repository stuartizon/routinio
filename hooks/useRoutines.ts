import { useEffect, useState } from 'react';

import { loadRoutines, saveRoutines } from '../storage/routines';
import { sampleRoutines } from '../storage/sampleRoutines';
import type { Routine, Task } from '../types/routine';
import { ALL_DAYS } from '../utils/frequency';

const DEFAULT_ROUTINE_TIME = '08:00';
const DEFAULT_ROUTINE_FREQUENCY = ALL_DAYS;

/**
 * Owns all routine/task state for the app and keeps it persisted. Loads
 * routines from AsyncStorage once on mount; most mutations below update
 * state and fire a `saveRoutines()` write as a side effect inside the
 * `setRoutines` updater (not awaited — persistence is best-effort and not
 * surfaced to the caller). Consumed via `RoutinesContext`
 * (`contexts/RoutinesContext.tsx`) rather than called directly in more than
 * one place in the tree.
 *
 * Routine *creation and editing* are both the exception: `draftRoutine`
 * holds a single, unkeyed in-memory routine — either a clone of an existing
 * one being edited, or a brand new one being created (only one draft can be
 * in progress at a time app-wide — see
 * docs/adr/0012-routine-edit-mode-draft-session.md and
 * docs/adr/0016-create-routine-uses-the-edit-draft-session.md).
 * `beginRoutineDraft` clones an existing routine into it; `beginNewRoutineDraft`
 * seeds it with a blank routine (default schedule, no tasks) instead.
 * `renameDraftRoutine`, `updateDraftRoutineSchedule`, `moveDraftTask`,
 * `addDraftTask`, `updateDraftTask`, and `deleteDraftTask` mutate only the
 * draft and never call `saveRoutines`; `saveRoutineDraft` commits it into
 * `routines` — replacing the matching routine if its id is already there,
 * appending it otherwise — with a single persisted write, then clears the
 * draft; `discardRoutineDraft` just clears it.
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
  deleteRoutine: (id: string) => void;
  resetNotificationModesToManual: () => void;
  loadSampleData: () => void;
  draftRoutine: Routine | null;
  beginRoutineDraft: (id: string) => void;
  beginNewRoutineDraft: () => Routine;
  discardRoutineDraft: () => void;
  saveRoutineDraft: () => void;
  renameDraftRoutine: (name: string) => void;
  updateDraftRoutineSchedule: (updates: Partial<Pick<Routine, 'time' | 'frequency' | 'notificationMode'>>) => void;
  moveDraftTask: (fromIndex: number, toIndex: number) => void;
  addDraftTask: (input: Omit<Task, 'id'>) => Task;
  updateDraftTask: (taskId: string, updates: Partial<Pick<Task, 'name' | 'durationSeconds' | 'icon'>>) => void;
  deleteDraftTask: (taskId: string) => void;
}

export function useRoutines(): UseRoutinesResult {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draftRoutine, setDraftRoutine] = useState<Routine | null>(null);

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

  function beginRoutineDraft(id: string) {
    const routine = routines.find((candidate) => candidate.id === id);
    if (!routine) {
      return;
    }
    setDraftRoutine({ ...routine, tasks: routine.tasks.map((task) => ({ ...task })) });
  }

  function beginNewRoutineDraft(): Routine {
    const newRoutine: Routine = {
      id: createRoutineId(),
      name: '',
      time: DEFAULT_ROUTINE_TIME,
      frequency: DEFAULT_ROUTINE_FREQUENCY,
      notificationMode: 'notification',
      tasks: [],
    };
    setDraftRoutine(newRoutine);
    return newRoutine;
  }

  function discardRoutineDraft() {
    setDraftRoutine(null);
  }

  function saveRoutineDraft() {
    if (!draftRoutine) {
      return;
    }

    setRoutines((current) => {
      const isExistingRoutine = current.some((routine) => routine.id === draftRoutine.id);
      const next = isExistingRoutine
        ? current.map((routine) => (routine.id === draftRoutine.id ? draftRoutine : routine))
        : [...current, draftRoutine];
      saveRoutines(next);
      return next;
    });
    setDraftRoutine(null);
  }

  function renameDraftRoutine(name: string) {
    setDraftRoutine((current) => (current ? { ...current, name } : current));
  }

  function updateDraftRoutineSchedule(updates: Partial<Pick<Routine, 'time' | 'frequency' | 'notificationMode'>>) {
    setDraftRoutine((current) => (current ? { ...current, ...updates } : current));
  }

  function moveDraftTask(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) {
      return;
    }

    setDraftRoutine((current) => {
      if (!current) {
        return current;
      }
      const tasks = [...current.tasks];
      const [moved] = tasks.splice(fromIndex, 1);
      tasks.splice(toIndex, 0, moved);
      return { ...current, tasks };
    });
  }

  function addDraftTask(input: Omit<Task, 'id'>): Task {
    const newTask: Task = {
      id: createTaskId(),
      ...input,
    };

    setDraftRoutine((current) => (current ? { ...current, tasks: [...current.tasks, newTask] } : current));

    return newTask;
  }

  function updateDraftTask(taskId: string, updates: Partial<Pick<Task, 'name' | 'durationSeconds' | 'icon'>>) {
    setDraftRoutine((current) => {
      if (!current) {
        return current;
      }
      const tasks = current.tasks.map((task) => (task.id === taskId ? { ...task, ...updates } : task));
      return { ...current, tasks };
    });
  }

  function deleteDraftTask(taskId: string) {
    setDraftRoutine((current) => {
      if (!current) {
        return current;
      }
      return { ...current, tasks: current.tasks.filter((task) => task.id !== taskId) };
    });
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
    deleteRoutine,
    resetNotificationModesToManual,
    loadSampleData,
    draftRoutine,
    beginRoutineDraft,
    beginNewRoutineDraft,
    discardRoutineDraft,
    saveRoutineDraft,
    renameDraftRoutine,
    updateDraftRoutineSchedule,
    moveDraftTask,
    addDraftTask,
    updateDraftTask,
    deleteDraftTask,
  };
}
