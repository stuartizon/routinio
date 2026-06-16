import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Routine } from '../types/routine';

const ROUTINES_KEY = '@routinio/routines';

/**
 * Returns the persisted routines, or `null` if nothing has ever been saved
 * (as opposed to the user having explicitly cleared their routines, which
 * is persisted as an empty array).
 */
export async function loadRoutines(): Promise<Routine[] | null> {
  const json = await AsyncStorage.getItem(ROUTINES_KEY);
  if (!json) return null;
  type StoredRoutine = Omit<Routine, 'notificationMode'> & { notificationMode?: Routine['notificationMode'] };
  const routines = JSON.parse(json) as StoredRoutine[];
  return routines.map((r) => ({ ...r, notificationMode: r.notificationMode ?? 'notification' }));
}

export async function saveRoutines(routines: Routine[]): Promise<void> {
  await AsyncStorage.setItem(ROUTINES_KEY, JSON.stringify(routines));
}
