import { renderHook, waitFor } from '@testing-library/react-native';

import { useRoutines } from './useRoutines';
import { loadRoutines } from '../storage/routines';
import type { Routine } from '../types/routine';

jest.mock('../storage/routines');

const mockLoadRoutines = loadRoutines as jest.MockedFunction<typeof loadRoutines>;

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
});
