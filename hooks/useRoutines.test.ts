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

  describe('moveTask', () => {
    it('reorders the tasks within the matching routine and persists the new order', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.moveTask('multi', 0, 2);
      });

      expect(result.current.routines[0].tasks).toEqual([
        routineWithTasks.tasks[1],
        routineWithTasks.tasks[2],
        routineWithTasks.tasks[0],
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineWithTasks, tasks: [routineWithTasks.tasks[1], routineWithTasks.tasks[2], routineWithTasks.tasks[0]] },
        ]),
      );
    });

    it('does not affect other routines', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.moveTask('multi', 2, 0);
      });

      expect(result.current.routines[0]).toEqual(routineA);
    });

    it('does nothing when the source and destination indexes are the same', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.moveTask('multi', 1, 1);
      });

      expect(result.current.routines[0].tasks).toEqual(routineWithTasks.tasks);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });

  describe('renameRoutine', () => {
    it('updates the name of the matching routine and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.renameRoutine('a', 'Renamed Routine');
      });

      expect(result.current.routines).toEqual([
        { ...routineA, name: 'Renamed Routine' },
        routineB,
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineA, name: 'Renamed Routine' },
          routineB,
        ]),
      );
    });

    it('trims surrounding whitespace from the new name', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.renameRoutine('a', '  Renamed Routine  ');
      });

      expect(result.current.routines).toEqual([{ ...routineA, name: 'Renamed Routine' }]);
    });

    it('does not update or persist when the new name is empty or whitespace-only', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.renameRoutine('a', '   ');
      });

      expect(result.current.routines).toEqual([routineA]);
      expect(mockSaveRoutines).not.toHaveBeenCalled();
    });
  });

  describe('updateRoutineSchedule', () => {
    it('updates the time of the matching routine and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.updateRoutineSchedule('a', { time: '08:30' });
      });

      expect(result.current.routines).toEqual([
        { ...routineA, time: '08:30' },
        routineB,
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineA, time: '08:30' },
          routineB,
        ]),
      );
    });

    it('updates the frequency of the matching routine and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.updateRoutineSchedule('a', { frequency: [1, 3] });
      });

      expect(result.current.routines).toEqual([
        { ...routineA, frequency: [1, 3] },
        routineB,
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineA, frequency: [1, 3] },
          routineB,
        ]),
      );
    });

    it('updates both time and frequency together', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.updateRoutineSchedule('a', { time: '18:00', frequency: [6] });
      });

      expect(result.current.routines).toEqual([{ ...routineA, time: '18:00', frequency: [6] }]);
    });

    it('updates the notificationMode of the matching routine and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineB]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.updateRoutineSchedule('a', { notificationMode: 'manual' });
      });

      expect(result.current.routines).toEqual([
        { ...routineA, notificationMode: 'manual' },
        routineB,
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineA, notificationMode: 'manual' },
          routineB,
        ]),
      );
    });
  });

  describe('updateTask', () => {
    it('updates the name and duration of the matching task and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.updateTask('multi', 'task-2', { name: 'Renamed task', durationSeconds: 750 });
      });

      const updatedTask: Task = { ...routineWithTasks.tasks[1], name: 'Renamed task', durationSeconds: 750 };
      expect(result.current.routines[0].tasks).toEqual([
        routineWithTasks.tasks[0],
        updatedTask,
        routineWithTasks.tasks[2],
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineWithTasks, tasks: [routineWithTasks.tasks[0], updatedTask, routineWithTasks.tasks[2]] },
        ]),
      );
    });

    it('does not affect other routines', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.updateTask('multi', 'task-1', { name: 'Renamed task', durationSeconds: 60 });
      });

      expect(result.current.routines[0]).toEqual(routineA);
    });

    it('updates the icon of the matching task and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.updateTask('multi', 'task-2', { icon: 'bed' });
      });

      const updatedTask: Task = { ...routineWithTasks.tasks[1], icon: 'bed' };
      expect(result.current.routines[0].tasks).toEqual([
        routineWithTasks.tasks[0],
        updatedTask,
        routineWithTasks.tasks[2],
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineWithTasks, tasks: [routineWithTasks.tasks[0], updatedTask, routineWithTasks.tasks[2]] },
        ]),
      );
    });
  });

  describe('addTask', () => {
    it('appends a new task with the given values to the matching routine and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      let newTask: Task | undefined;
      await act(async () => {
        newTask = result.current.addTask('multi', { name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' });
      });

      expect(newTask).toMatchObject({ name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' });
      expect(newTask?.id).toBeTruthy();
      expect(result.current.routines[0].tasks).toEqual([...routineWithTasks.tasks, newTask]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineWithTasks, tasks: [...routineWithTasks.tasks, newTask] },
        ]),
      );
    });

    it('does not affect other routines', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.addTask('multi', { name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' });
      });

      expect(result.current.routines[0]).toEqual(routineA);
    });

    it('assigns each new task a unique id', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      let first: Task | undefined;
      let second: Task | undefined;
      await act(async () => {
        first = result.current.addTask('multi', { name: 'Brush teeth', durationSeconds: 120, icon: 'toothbrush' });
        second = result.current.addTask('multi', { name: 'Floss', durationSeconds: 60, icon: 'floss' });
      });

      expect(first?.id).not.toEqual(second?.id);
    });
  });

  describe('deleteTask', () => {
    it('removes the matching task from the routine and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.deleteTask('multi', 'task-2');
      });

      expect(result.current.routines[0].tasks).toEqual([
        routineWithTasks.tasks[0],
        routineWithTasks.tasks[2],
      ]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([
          { ...routineWithTasks, tasks: [routineWithTasks.tasks[0], routineWithTasks.tasks[2]] },
        ]),
      );
    });

    it('does not affect other routines', async () => {
      mockLoadRoutines.mockResolvedValue([routineA, routineWithTasks]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      await act(async () => {
        result.current.deleteTask('multi', 'task-1');
      });

      expect(result.current.routines[0]).toEqual(routineA);
    });
  });

  describe('addRoutine', () => {
    it('appends a new routine with the given values and persists it', async () => {
      mockLoadRoutines.mockResolvedValue([routineA]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      let newRoutine: Routine | undefined;
      await act(async () => {
        newRoutine = result.current.addRoutine({ name: 'Evening Routine', time: '20:00', frequency: [0, 1, 2, 3, 4, 5, 6], notificationMode: 'manual' });
      });

      expect(newRoutine).toMatchObject({ name: 'Evening Routine', time: '20:00', frequency: [0, 1, 2, 3, 4, 5, 6], tasks: [] });
      expect(newRoutine?.id).toBeTruthy();
      expect(result.current.routines).toEqual([routineA, newRoutine]);
      await waitFor(() =>
        expect(mockSaveRoutines).toHaveBeenCalledWith([routineA, newRoutine]),
      );
    });

    it('assigns each new routine a unique id', async () => {
      mockLoadRoutines.mockResolvedValue([]);

      const { result } = await renderHook(() => useRoutines());

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      let first: Routine | undefined;
      let second: Routine | undefined;
      await act(async () => {
        first = result.current.addRoutine({ name: 'Morning Routine', time: '07:00', frequency: [0, 1, 2, 3, 4, 5, 6], notificationMode: 'manual' });
        second = result.current.addRoutine({ name: 'Evening Routine', time: '20:00', frequency: [0, 1, 2, 3, 4, 5, 6], notificationMode: 'manual' });
      });

      expect(first?.id).not.toEqual(second?.id);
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
