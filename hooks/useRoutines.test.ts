import { renderHook, waitFor } from '@testing-library/react-native';

import { useRoutines } from './useRoutines';
import { loadRoutines, saveRoutines } from '../storage/routines';
import { sampleRoutines } from '../storage/sampleRoutines';
import type { Routine } from '../types/routine';

jest.mock('../storage/routines');

const mockLoadRoutines = loadRoutines as jest.MockedFunction<typeof loadRoutines>;
const mockSaveRoutines = saveRoutines as jest.MockedFunction<typeof saveRoutines>;

const sampleRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  recurrenceLabel: 'Every day',
  tasks: [{ id: 'wake', name: 'Wake up', durationMinutes: 5 }],
};

describe('useRoutines', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('loads persisted routines on mount', async () => {
    mockLoadRoutines.mockResolvedValue([sampleRoutine]);

    const { result } = await renderHook(() => useRoutines());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.routines).toEqual([sampleRoutine]);
  });

  it('reflects an empty list when no routines are persisted', async () => {
    mockLoadRoutines.mockResolvedValue([]);

    const { result } = await renderHook(() => useRoutines());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.routines).toEqual([]);
  });

  describe('first launch (storage never initialized)', () => {
    const devFlag = globalThis as unknown as { __DEV__: boolean };
    const originalDev = devFlag.__DEV__;

    afterEach(() => {
      devFlag.__DEV__ = originalDev;
    });

    it('seeds and persists sample routines in development', async () => {
      devFlag.__DEV__ = true;
      mockLoadRoutines.mockResolvedValue(null);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.routines).toEqual(sampleRoutines);
      expect(mockSaveRoutines).toHaveBeenCalledWith(sampleRoutines);
    });

    it('starts empty in production, without persisting anything', async () => {
      devFlag.__DEV__ = false;
      mockLoadRoutines.mockResolvedValue(null);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.routines).toEqual([]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });
});
