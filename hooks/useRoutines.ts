import { useEffect, useState } from 'react';

import { loadRoutines } from '../storage/routines';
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

    loadRoutines().then((loaded) => {
      if (isMounted) {
        setRoutines(loaded);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return { routines, isLoading };
}
