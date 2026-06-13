import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadRoutines, saveRoutines } from './routines';
import type { Routine } from '../types/routine';

const sampleRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  recurrenceLabel: 'Every day',
  tasks: [
    { id: 'wake', name: 'Wake up', durationMinutes: 5 },
    { id: 'stretch', name: 'Stretch', durationMinutes: 10 },
  ],
};

describe('routines storage', () => {
  afterEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns an empty array when nothing has been saved', async () => {
    expect(await loadRoutines()).toEqual([]);
  });

  it('returns previously saved routines', async () => {
    await saveRoutines([sampleRoutine]);

    expect(await loadRoutines()).toEqual([sampleRoutine]);
  });

  it('overwrites previously saved routines', async () => {
    await saveRoutines([sampleRoutine]);
    await saveRoutines([]);

    expect(await loadRoutines()).toEqual([]);
  });
});
