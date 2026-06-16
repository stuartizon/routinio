import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadRoutines, saveRoutines } from './routines';
import type { Routine } from '../types/routine';

const sampleRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [
    { id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' },
    { id: 'stretch', name: 'Stretch', durationSeconds: 600, icon: 'stretch' },
  ],
};

describe('routines storage', () => {
  afterEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns null when nothing has ever been saved', async () => {
    expect(await loadRoutines()).toBeNull();
  });

  it('returns previously saved routines', async () => {
    await saveRoutines([sampleRoutine]);

    expect(await loadRoutines()).toEqual([sampleRoutine]);
  });

  it('returns an empty array when explicitly saved as empty', async () => {
    await saveRoutines([sampleRoutine]);
    await saveRoutines([]);

    expect(await loadRoutines()).toEqual([]);
  });

  it('defaults notificationMode to notification for routines that predate the field', async () => {
    const legacy = { ...sampleRoutine } as Partial<Routine>;
    delete legacy.notificationMode;
    await AsyncStorage.setItem('@routinio/routines', JSON.stringify([legacy]));

    const loaded = await loadRoutines();

    expect(loaded?.[0].notificationMode).toBe('notification');
  });
});
