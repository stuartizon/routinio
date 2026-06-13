import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Routine } from '../types/routine';

const ROUTINES_KEY = '@anchor/routines';

export async function loadRoutines(): Promise<Routine[]> {
  const json = await AsyncStorage.getItem(ROUTINES_KEY);
  return json ? (JSON.parse(json) as Routine[]) : [];
}

export async function saveRoutines(routines: Routine[]): Promise<void> {
  await AsyncStorage.setItem(ROUTINES_KEY, JSON.stringify(routines));
}
