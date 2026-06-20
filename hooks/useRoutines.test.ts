import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useRoutines } from './useRoutines';
import { loadRoutines, saveRoutines } from '../storage/routines';
import { sampleRoutines } from '../storage/sampleRoutines';
import type { Routine, Task } from '../types/routine';

jest.mock('../storage/routines');

const mockLoadRoutines = loadRoutines as jest.MockedFunction<typeof loadRoutines>;
const mockSaveRoutines = saveRoutines as jest.MockedFunction<typeof saveRoutines>;

const sampleRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [{ id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' }],
};

const routineA: Routine = {
  id: 'a',
  name: 'Routine A',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [{ id: 'a-task', name: 'Task A', durationSeconds: 300, icon: 'book' }],
};

const routineB: Routine = {
  id: 'b',
  name: 'Routine B',
  time: '12:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [{ id: 'b-task', name: 'Task B', durationSeconds: 300, icon: 'laptop' }],
};

const routineC: Routine = {
  id: 'c',
  name: 'Routine C',
  time: '21:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [{ id: 'c-task', name: 'Task C', durationSeconds: 300, icon: 'pencil' }],
};

const routineWithTasks: Routine = {
  id: 'multi',
  name: 'Multi-task Routine',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [
    { id: 'task-1', name: 'Task 1', durationSeconds: 300, icon: 'book' },
    { id: 'task-2', name: 'Task 2', durationSeconds: 600, icon: 'laptop' },
    { id: 'task-3', name: 'Task 3', durationSeconds: 900, icon: 'pencil' },
  ],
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

  it('starts empty when storage was never initialized, without persisting anything', async () => {
    mockLoadRoutines.mockResolvedValue(null);

    const { result } = await renderHook(() => useRoutines());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.routines).toEqual([]);
    expect(mockSaveRoutines).not.toHaveBeenCalled();
  });

  describe('loadSampleData', () => {
    it('replaces the routines with the sample data and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.loadSampleData();
      });

      expect(result.current.routines).toEqual(sampleRoutines);
      expect(mockSaveRoutines).toHaveBeenCalledWith(sampleRoutines);
    });
  });

  describe('moveRoutine', () => {
    it('reorders the routines and persists the new order', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB, routineC]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.moveRoutine(0, 2);
      });

      expect(result.current.routines).toEqual([routineB, routineC, routineA]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([routineB, routineC, routineA]),
      );
    });

    it('moving a routine downward shifts the routines in between up by one', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB, routineC]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.moveRoutine(2, 0);
      });

      expect(result.current.routines).toEqual([routineC, routineA, routineB]);
    });

    it('does nothing when the source and destination indexes are the same', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB, routineC]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.moveRoutine(1, 1);
      });

      expect(result.current.routines).toEqual([routineA, routineB, routineC]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });

  describe('beginRoutineDraft', () => {
    it('clones the matching routine into draftRoutine', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('a');
      });

      expect(result.current.draftRoutine).toEqual(routineA);
    });

    it('does nothing when no routine matches the id', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('missing');
      });

      expect(result.current.draftRoutine).toBeNull();
    });

    it('deep-clones tasks so mutating the draft does not affect the persisted routine', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      await act(async () => {
        result.current.updateDraftTask('task-1', { name: 'Changed' });
      });

      expect(result.current.routines[0].tasks[0].name).toBe('Task 1');
      expect(result.current.draftRoutine?.tasks[0].name).toBe('Changed');
    });
  });

  describe('discardRoutineDraft', () => {
    it('clears the draft without persisting anything', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('a');
      });
      await act(async () => {
        result.current.renameDraftRoutine('Changed');
      });
      await act(async () => {
        result.current.discardRoutineDraft();
      });

      expect(result.current.draftRoutine).toBeNull();
      expect(result.current.routines).toEqual([routineA]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });

  describe('saveRoutineDraft', () => {
    it('writes the draft into routines as-is, persists it, and clears the draft', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('a');
      });
      await act(async () => {
        result.current.renameDraftRoutine('  Renamed  ');
      });
      await act(async () => {
        result.current.saveRoutineDraft();
      });

      const expected = { ...routineA, name: '  Renamed  ' };
      expect(result.current.routines).toEqual([expected, routineB]);
      expect(result.current.draftRoutine).toBeNull();
      await waitFor(() => expect(mockSaveRoutines).toHaveBeenCalledWith([expected, routineB]));
    });

    it('does not affect other routines', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      await act(async () => {
        result.current.renameDraftRoutine('Renamed');
      });
      await act(async () => {
        result.current.saveRoutineDraft();
      });

      expect(result.current.routines[0]).toEqual(routineA);
    });

    it('persists a blank name as-is', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('a');
      });
      await act(async () => {
        result.current.renameDraftRoutine('   ');
      });
      await act(async () => {
        result.current.saveRoutineDraft();
      });

      const expected = { ...routineA, name: '   ' };
      expect(result.current.routines).toEqual([expected]);
      expect(result.current.draftRoutine).toBeNull();
      await waitFor(() => expect(mockSaveRoutines).toHaveBeenCalledWith([expected]));
    });

    it('does nothing when there is no active draft', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.saveRoutineDraft();
      });

      expect(result.current.routines).toEqual([routineA]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });

    it('appends the draft as a new routine when its id is not already in routines', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      let newDraft: Routine | undefined;
      await act(async () => {
        newDraft = result.current.beginNewRoutineDraft();
      });
      await act(async () => {
        result.current.renameDraftRoutine('Evening Routine');
      });
      await act(async () => {
        result.current.saveRoutineDraft();
      });

      const expected = { ...newDraft, name: 'Evening Routine' };
      expect(result.current.routines).toEqual([routineA, expected]);
      expect(result.current.draftRoutine).toBeNull();
      await waitFor(() => expect(mockSaveRoutines).toHaveBeenCalledWith([routineA, expected]));
    });
  });

  describe('renameDraftRoutine', () => {
    it('updates the name of the draft without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('a');
      });
      await act(async () => {
        result.current.renameDraftRoutine('New Name');
      });

      expect(result.current.draftRoutine?.name).toBe('New Name');
      expect(result.current.routines).toEqual([routineA]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });

    it('allows an empty name in the draft', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('a');
      });
      await act(async () => {
        result.current.renameDraftRoutine('');
      });

      expect(result.current.draftRoutine?.name).toBe('');
    });
  });

  describe('updateDraftRoutineSchedule', () => {
    it('updates time, frequency, and notificationMode on the draft without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('a');
      });
      await act(async () => {
        result.current.updateDraftRoutineSchedule({ time: '18:00', frequency: [6], notificationMode: 'manual' });
      });

      expect(result.current.draftRoutine).toMatchObject({
        time: '18:00',
        frequency: [6],
        notificationMode: 'manual',
      });
      expect(result.current.routines).toEqual([routineA]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });

  describe('moveDraftTask', () => {
    it('reorders the draft tasks without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      await act(async () => {
        result.current.moveDraftTask(0, 2);
      });

      expect(result.current.draftRoutine?.tasks).toEqual([
        routineWithTasks.tasks[1],
        routineWithTasks.tasks[2],
        routineWithTasks.tasks[0],
      ]);
      expect(result.current.routines[0].tasks).toEqual(routineWithTasks.tasks);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });

    it('does nothing when the source and destination indexes are the same', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      await act(async () => {
        result.current.moveDraftTask(1, 1);
      });

      expect(result.current.draftRoutine?.tasks).toEqual(routineWithTasks.tasks);
    });
  });

  describe('addDraftTask', () => {
    it('appends a new task to the draft without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      let newTask: Task | undefined;
      await act(async () => {
        newTask = result.current.addDraftTask({ name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' });
      });

      expect(newTask).toMatchObject({ name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' });
      expect(newTask?.id).toBeTruthy();
      expect(result.current.draftRoutine?.tasks).toEqual([...routineWithTasks.tasks, newTask]);
      expect(result.current.routines[0].tasks).toEqual(routineWithTasks.tasks);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });

    it('assigns each new task a unique id', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      let first: Task | undefined;
      let second: Task | undefined;
      await act(async () => {
        first = result.current.addDraftTask({ name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' });
        second = result.current.addDraftTask({ name: 'Floss', durationSeconds: 60, icon: 'floss' });
      });

      expect(first?.id).not.toEqual(second?.id);
    });
  });

  describe('updateDraftTask', () => {
    it('updates the name and duration of the matching draft task without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      await act(async () => {
        result.current.updateDraftTask('task-2', { name: 'Renamed task', durationSeconds: 750 });
      });

      const updatedTask: Task = { ...routineWithTasks.tasks[1], name: 'Renamed task', durationSeconds: 750 };
      expect(result.current.draftRoutine?.tasks).toEqual([
        routineWithTasks.tasks[0],
        updatedTask,
        routineWithTasks.tasks[2],
      ]);
      expect(result.current.routines[0].tasks).toEqual(routineWithTasks.tasks);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });

    it('updates the icon of the matching draft task without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      await act(async () => {
        result.current.updateDraftTask('task-2', { icon: 'bed' });
      });

      const updatedTask: Task = { ...routineWithTasks.tasks[1], icon: 'bed' };
      expect(result.current.draftRoutine?.tasks).toEqual([
        routineWithTasks.tasks[0],
        updatedTask,
        routineWithTasks.tasks[2],
      ]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });

  describe('deleteDraftTask', () => {
    it('removes the matching task from the draft without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginRoutineDraft('multi');
      });
      await act(async () => {
        result.current.deleteDraftTask('task-2');
      });

      expect(result.current.draftRoutine?.tasks).toEqual([
        routineWithTasks.tasks[0],
        routineWithTasks.tasks[2],
      ]);
      expect(result.current.routines[0].tasks).toEqual(routineWithTasks.tasks);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });

  describe('beginNewRoutineDraft', () => {
    it('starts a blank draft with default schedule and no tasks, without persisting', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.beginNewRoutineDraft();
      });

      expect(result.current.draftRoutine).toMatchObject({
        name: '',
        time: '08:00',
        frequency: [0, 1, 2, 3, 4, 5, 6],
        notificationMode: 'notification',
        tasks: [],
      });
      expect(result.current.routines).toEqual([routineA]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });

    it('assigns the draft a unique id', async () => {
      mockLoadRoutines.mockResolvedValue([]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      let first: Routine | undefined;
      let second: Routine | undefined;
      await act(async () => {
        first = result.current.beginNewRoutineDraft();
      });
      await act(async () => {
        second = result.current.beginNewRoutineDraft();
      });

      expect(first?.id).toBeTruthy();
      expect(first?.id).not.toEqual(second?.id);
    });

    it('returns the new draft routine', async () => {
      mockLoadRoutines.mockResolvedValue([]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      let newRoutine: Routine | undefined;
      await act(async () => {
        newRoutine = result.current.beginNewRoutineDraft();
      });

      expect(newRoutine).toEqual(result.current.draftRoutine);
    });
  });

  describe('deleteRoutine', () => {
    it('removes the matching routine and persists the new list', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.deleteRoutine('a');
      });

      expect(result.current.routines).toEqual([routineB]);
      await waitFor(() => expect(mockSaveRoutines).toHaveBeenCalledWith([routineB]));
    });

    it('does not affect other routines', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB, routineC]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.deleteRoutine('b');
      });

      expect(result.current.routines).toEqual([routineA, routineC]);
    });
  });

  describe('resetNotificationModesToManual', () => {
    it('sets all non-manual routines to manual and persists the change', async () => {
      const alarmRoutine: Routine = { ...routineA, id: 'alarm', notificationMode: 'alarm' };
      const notifRoutine: Routine = { ...routineB, notificationMode: 'notification' };
      const manualRoutine: Routine = { ...routineC, notificationMode: 'manual' };
      mockLoadRoutines.mockResolvedValue([alarmRoutine, notifRoutine, manualRoutine]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.resetNotificationModesToManual();
      });

      expect(result.current.routines).toEqual([
        { ...alarmRoutine, notificationMode: 'manual' },
        { ...notifRoutine, notificationMode: 'manual' },
        manualRoutine,
      ]);
      expect(mockSaveRoutines).toHaveBeenCalledWith([
        { ...alarmRoutine, notificationMode: 'manual' },
        { ...notifRoutine, notificationMode: 'manual' },
        manualRoutine,
      ]);
    });

    it('does nothing when all routines are already manual', async () => {
      const manualA: Routine = { ...routineA, notificationMode: 'manual' };
      const manualB: Routine = { ...routineB, notificationMode: 'manual' };
      mockLoadRoutines.mockResolvedValue([manualA, manualB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      mockSaveRoutines.mockClear();

      await act(async () => {
        result.current.resetNotificationModesToManual();
      });

      expect(result.current.routines).toEqual([manualA, manualB]);
      expect(mockSaveRoutines).toHaveBeenCalledWith([manualA, manualB]);
    });
  });
});
