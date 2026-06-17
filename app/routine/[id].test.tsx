import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';
import type { Routine } from '../../types/routine';
import RoutineDetail from './[id]';

jest.mock('../../contexts/RoutinesContext');
jest.mock('../../hooks/useNotificationPermission');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

const mockImpactAsync = Haptics.impactAsync as jest.Mock;
const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseLocalSearchParams = useLocalSearchParams as jest.MockedFunction<typeof useLocalSearchParams>;
const mockUseNotificationPermission = useNotificationPermission as jest.MockedFunction<typeof useNotificationPermission>;

async function pressHardwareBack() {
  const addEventListener = BackHandler.addEventListener as jest.Mock;
  const [, handler] = addEventListener.mock.calls[addEventListener.mock.calls.length - 1];
  let result: boolean | null | undefined;
  await act(async () => {
    result = handler();
  });
  return result;
}

const morningRoutine: Routine = {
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

const emptyRoutine: Routine = {
  id: 'empty',
  name: 'Empty Routine',
  time: '06:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [],
};

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [morningRoutine, emptyRoutine],
    isLoading: false,
    moveRoutine: jest.fn(),
    moveTask: jest.fn(),
    renameRoutine: jest.fn(),
    updateRoutineSchedule: jest.fn(),
    addRoutine: jest.fn(),
    updateTask: jest.fn(),
    addTask: jest.fn(),
    deleteTask: jest.fn(),
    deleteRoutine: jest.fn(),
    resetNotificationModesToManual: jest.fn(),
    loadSampleData: jest.fn(),
    ...overrides,
  });
}

function renderScreen() {
  return render(
    <PaperProvider>
      <RoutineDetail />
    </PaperProvider>,
  );
}

describe('RoutineDetail', () => {
  beforeEach(() => {
    jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    mockUseLocalSearchParams.mockReturnValue({ id: 'morning' });
    mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockUseNotificationPermission.mockReturnValue(true);
    mockRoutines();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders the routine name', async () => {
    await renderScreen();

    expect(screen.getAllByText('Morning Routine').length).toBeGreaterThan(0);
  });

  it('truncates a long routine name to a single line in view mode', async () => {
    await renderScreen();

    expect(screen.getByText('Morning Routine').props.numberOfLines).toBe(1);
  });

  it('renders the formatted time on the time chip', async () => {
    await renderScreen();

    expect(screen.getByText('7:00 AM')).toBeOnTheScreen();
  });

  it('renders the recurrence label on the frequency chip', async () => {
    await renderScreen();

    expect(screen.getByText('Every day')).toBeOnTheScreen();
  });

  it('shows the notification chip as selected when the routine has notificationMode notification', async () => {
    await renderScreen();

    expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
  });

  it('calls updateRoutineSchedule with manual when the notification toggle is pressed while on', async () => {
    const updateRoutineSchedule = jest.fn();
    mockRoutines({ updateRoutineSchedule });
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Enable notification'));

    expect(updateRoutineSchedule).toHaveBeenCalledWith('morning', { notificationMode: 'manual' });
  });

  it('renders the task count and total duration', async () => {
    await renderScreen();

    expect(screen.getByText('2 tasks · 15 min total')).toBeOnTheScreen();
  });

  it('does not render a task count for a routine with no tasks', async () => {
    mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });

    await renderScreen();

    expect(screen.queryByText(/tasks? ·/)).not.toBeOnTheScreen();
  });

  it('shows an empty state with a hint to use the add button for a routine with no tasks', async () => {
    mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });

    await renderScreen();

    expect(screen.getByText('No tasks yet')).toBeOnTheScreen();
    expect(screen.getByText('Tap the + button to add a task to this routine.')).toBeOnTheScreen();
  });

  it('does not show the empty-routine state for a routine with tasks', async () => {
    await renderScreen();

    expect(screen.queryByText('No tasks yet')).not.toBeOnTheScreen();
    expect(screen.queryByText('Tap the + button to add a task to this routine.')).not.toBeOnTheScreen();
  });

  it('renders each task with its name and duration', async () => {
    await renderScreen();

    expect(screen.getByText('Wake up')).toBeOnTheScreen();
    expect(screen.getByText('5 min')).toBeOnTheScreen();
    expect(screen.getByText('Stretch')).toBeOnTheScreen();
    expect(screen.getByText('10 min')).toBeOnTheScreen();
  });

  describe('adding a task', () => {
    it('has an accessible add task control', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Add task')).toBeOnTheScreen();
    });

    it('navigates to the add task screen', async () => {
      const push = jest.fn();
      const addTask = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Add task'));

      expect(addTask).not.toHaveBeenCalled();
      expect(push).toHaveBeenCalledWith('/routine/morning/task/new');
    });
  });

  describe('editing a task', () => {
    it('navigates to the task detail screen when pressed', async () => {
      const push = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit Wake up'));

      expect(push).toHaveBeenCalledWith('/routine/morning/task/wake');
    });
  });

  describe('reordering tasks', () => {
    it('has an accessible reorder control for each task', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Reorder Wake up')).toBeOnTheScreen();
      expect(screen.getByLabelText('Reorder Stretch')).toBeOnTheScreen();
    });

    it('omits the Move up action for the first task and Move down for the last', async () => {
      await renderScreen();

      const firstHandle = screen.getByLabelText('Reorder Wake up');
      const lastHandle = screen.getByLabelText('Reorder Stretch');

      expect(firstHandle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveUp' })]),
      );
      expect(lastHandle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveDown' })]),
      );
    });

    it('calls moveTask when a task is moved down via the accessibility action', async () => {
      const moveTask = jest.fn();
      mockRoutines({ moveTask });
      await renderScreen();

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveDown' },
      });

      expect(moveTask).toHaveBeenCalledWith('morning', 0, 1);
    });

    it('calls moveTask when a task is moved up via the accessibility action', async () => {
      const moveTask = jest.fn();
      mockRoutines({ moveTask });
      await renderScreen();

      fireEvent(screen.getByLabelText('Reorder Stretch'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveUp' },
      });

      expect(moveTask).toHaveBeenCalledWith('morning', 1, 0);
    });
  });

  it('has a back button that navigates back', async () => {
    const back = jest.fn();
    mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Back'));

    expect(back).toHaveBeenCalled();
  });

  it('does not crash if the routine is not found', async () => {
    mockRoutines({ routines: [] });

    await renderScreen();

    expect(screen.getByLabelText('Back')).toBeOnTheScreen();
  });

  describe('editing the routine name', () => {
    it('has an accessible edit control', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Edit routine name')).toBeOnTheScreen();
    });

    it('shows an editable field pre-filled with the current name when pressed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));

      await waitFor(() => expect(screen.getByDisplayValue('Morning Routine')).toBeOnTheScreen());
    });

    it('shows placeholder text in the name field while editing', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));

      await waitFor(() => expect(screen.getByPlaceholderText('e.g. Morning routine')).toBeOnTheScreen());
    });

    it('saves the new name when editing is submitted', async () => {
      const renameRoutine = jest.fn();
      mockRoutines({ renameRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));
      const input = await screen.findByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');

      await waitFor(() => expect(renameRoutine).toHaveBeenCalledWith('morning', 'Evening Routine'));
      expect(screen.getByLabelText('Edit routine name')).toBeOnTheScreen();
    });

    it('saves the new name when the field loses focus', async () => {
      const renameRoutine = jest.fn();
      mockRoutines({ renameRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));
      const input = await screen.findByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent(input, 'blur');

      await waitFor(() => expect(renameRoutine).toHaveBeenCalledWith('morning', 'Evening Routine'));
    });

    it('shows a validation error and does not save when the name is cleared', async () => {
      const renameRoutine = jest.fn();
      mockRoutines({ renameRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));
      const input = await screen.findByLabelText('Routine name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');

      await waitFor(() => expect(screen.getByText("Routine name can't be empty")).toBeOnTheScreen());
      expect(renameRoutine).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });

    it('saves an in-progress edit when navigating back', async () => {
      const back = jest.fn();
      const renameRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ renameRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));
      const input = await screen.findByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));

      expect(renameRoutine).toHaveBeenCalledWith('morning', 'Evening Routine');
      expect(back).toHaveBeenCalled();
    });

    it('discards an empty edit when navigating back, without saving or warning', async () => {
      const back = jest.fn();
      const renameRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ renameRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));
      const input = await screen.findByLabelText('Routine name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));

      expect(renameRoutine).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('saves an in-progress edit when the hardware back button is pressed', async () => {
      const back = jest.fn();
      const renameRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ renameRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));
      const input = await screen.findByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      const handled = await pressHardwareBack();

      expect(renameRoutine).toHaveBeenCalledWith('morning', 'Evening Routine');
      expect(back).toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('discards an empty edit when the hardware back button is pressed, without saving or warning', async () => {
      const back = jest.fn();
      const renameRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ renameRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit routine name'));
      const input = await screen.findByLabelText('Routine name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      const handled = await pressHardwareBack();

      expect(renameRoutine).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
      expect(handled).toBe(true);
    });
  });

  describe('editing the time and frequency', () => {
    it('closes the time sheet instead of navigating back when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit notification time'));
      await screen.findByLabelText('Hour');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Hour')).toBeNull();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('closes the frequency sheet instead of navigating back when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit notification frequency'));
      await screen.findByLabelText('Monday');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Monday')).toBeNull();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });
  });

  describe('play button', () => {
    it('has an accessible play control', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Start Morning Routine')).toBeOnTheScreen();
    });

    it('navigates to the run screen when the routine has tasks', async () => {
      const push = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Start Morning Routine'));

      expect(push).toHaveBeenCalledWith('/routine/morning/run');
    });

    it('shows a snackbar prompt when the routine has no tasks', async () => {
      mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Start Empty Routine'));

      await waitFor(() => expect(screen.getByText(/add tasks to this routine/i)).toBeOnTheScreen());
    });

    it('does not navigate to the run screen when the routine has no tasks', async () => {
      const push = jest.fn();
      mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });
      mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Start Empty Routine'));

      expect(push).not.toHaveBeenCalledWith('/routine/empty/run');
    });
  });

  describe('deleting the routine', () => {
    it('renders an accessible delete action', async () => {
      await renderScreen();

      expect(screen.getByText('Delete routine')).toBeOnTheScreen();
    });

    it('shows a confirmation dialog when the delete action is pressed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByText('Delete routine'));

      expect(await screen.findByText('Delete this routine?')).toBeOnTheScreen();
    });

    it('keeps the routine and stays on the screen when the dialog is cancelled', async () => {
      const back = jest.fn();
      const deleteRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ deleteRoutine });
      await renderScreen();

      fireEvent.press(screen.getByText('Delete routine'));
      await screen.findByText('Delete this routine?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(deleteRoutine).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
      expect(screen.getAllByText('Morning Routine').length).toBeGreaterThan(0);
    });

    it('deletes the routine and navigates back when confirmed', async () => {
      const back = jest.fn();
      const deleteRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ deleteRoutine });
      await renderScreen();

      fireEvent.press(screen.getByText('Delete routine'));
      await screen.findByText('Delete this routine?');
      fireEvent.press(screen.getByText('Delete'));

      expect(deleteRoutine).toHaveBeenCalledWith('morning');
      expect(back).toHaveBeenCalled();
    });

    it('triggers a light impact haptic when the deletion is confirmed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByText('Delete routine'));
      await screen.findByText('Delete this routine?');
      fireEvent.press(screen.getByText('Delete'));

      expect(mockImpactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
    });

    it('dismisses the dialog instead of navigating back when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByText('Delete routine'));
      await screen.findByText('Delete this routine?');
      const handled = await pressHardwareBack();

      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });
  });
});
