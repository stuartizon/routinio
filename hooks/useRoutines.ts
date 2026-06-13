import { useEffect, useState } from 'react';

import { loadRoutines, saveRoutines } from '../storage/routines';
import { sampleRoutines } from '../storage/sampleRoutines';
import type { Routine } from '../types/routine';

export interface UseRoutinesResult {
  routines: Routine[];
  isLoading: boolean;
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

  return { routines, isLoading };
}
