import { useEffect, useState } from 'react';

import { loadRoutines, saveRoutines } from '../storage/routines';
import { sampleRoutines } from '../storage/sampleRoutines';
import type { Routine } from '../types/routine';

export interface UseRoutinesResult {
  routines: Routine[];
  isLoading: boolean;
  moveRoutine: (fromIndex: number, toIndex: number) => void;
  moveTask: (routineId: string, fromIndex: number, toIndex: number) => void;
  renameRoutine: (id: string, name: string) => void;
}

export function useRoutines(): UseRoutinesResult {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      const loaded = await loadRoutines();
      let result = loaded;

      if (result === null) {
        result = __DEV__ ? sampleRoutines : [];
        if (__DEV__) {
          await saveRoutines(result);
        }
      }

      if (isMounted) {
        setRoutines(result);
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

  return { routines, isLoading, moveRoutine, moveTask, renameRoutine };
}
