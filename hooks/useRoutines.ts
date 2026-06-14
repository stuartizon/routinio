import { useEffect, useState } from 'react';

import { loadRoutines, saveRoutines } from '../storage/routines';
import { sampleRoutines } from '../storage/sampleRoutines';
import type { Routine } from '../types/routine';

export interface UseRoutinesResult {
  routines: Routine[];
  isLoading: boolean;
  moveRoutine: (fromIndex: number, toIndex: number) => void;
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

  return { routines, isLoading, moveRoutine };
}
