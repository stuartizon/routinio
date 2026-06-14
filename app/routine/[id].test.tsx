import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../contexts/RoutinesContext';
import type { Routine } from '../../types/routine';
import RoutineDetail from './[id]';

jest.mock('../../contexts/RoutinesContext');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseLocalSearchParams = useLocalSearchParams as jest.MockedFunction<typeof useLocalSearchParams>;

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
  recurrenceLabel: 'Every day',
  tasks: [
    { id: 'wake', name: 'Wake up', durationMinutes: 5, icon: 'alarm-clock' },
    { id: 'stretch', name: 'Stretch', durationMinutes: 10, icon: 'stretch' },
  ],
};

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
    mockUseRouter.mockReturnValue({ back: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockUseRoutines.mockReturnValue({
      routines: [morningRoutine],
      isLoading: false,
      moveRoutine: jest.fn(),
      moveTask: jest.fn(),
      renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn(),
    });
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

  it('renders the formatted time and recurrence label', async () => {
    await renderScreen();

    expect(screen.getByText('7:00 AM · Every day')).toBeOnTheScreen();
  });

  it('renders the task count and total duration', async () => {
    await renderScreen();

    expect(screen.getByText('2 tasks · 15 min total')).toBeOnTheScreen();
  });

  it('renders each task with its name and duration', async () => {
    await renderScreen();

    expect(screen.getByText('Wake up')).toBeOnTheScreen();
    expect(screen.getByText('5 min')).toBeOnTheScreen();
    expect(screen.getByText('Stretch')).toBeOnTheScreen();
    expect(screen.getByText('10 min')).toBeOnTheScreen();
  });

  describe('editing a task', () => {
    it('opens an edit dialog pre-filled with the task details when pressed', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit Wake up'));

      expect(screen.getByDisplayValue('Wake up')).toBeOnTheScreen();
      expect(screen.getAllByText('5 min')).toHaveLength(2);
    });

    it('saves the edited name and duration when Save is pressed', async () => {
      const updateTask = jest.fn();
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine: jest.fn(),
        updateTask,
        loadSampleData: jest.fn(),
      });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit Wake up'));
      await fireEvent.changeText(screen.getByLabelText('Task name'), 'Wake up slowly');
      await fireEvent.press(screen.getByLabelText('Increase duration'));
      await fireEvent.press(screen.getByText('Save'));

      expect(updateTask).toHaveBeenCalledWith('morning', 'wake', {
        name: 'Wake up slowly',
        durationMinutes: 5.5,
        icon: 'alarm-clock',
      });
    });

    it('does not save changes when Cancel is pressed', async () => {
      const updateTask = jest.fn();
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine: jest.fn(),
        updateTask,
        loadSampleData: jest.fn(),
      });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit Wake up'));
      await fireEvent.changeText(screen.getByLabelText('Task name'), 'Changed name');
      await fireEvent.press(screen.getByText('Cancel'));

      expect(updateTask).not.toHaveBeenCalled();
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
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask,
        renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
      await renderScreen();

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveDown' },
      });

      expect(moveTask).toHaveBeenCalledWith('morning', 0, 1);
    });

    it('calls moveTask when a task is moved up via the accessibility action', async () => {
      const moveTask = jest.fn();
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask,
        renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
    mockUseRoutines.mockReturnValue({ routines: [], isLoading: false, moveRoutine: jest.fn(), moveTask: jest.fn(), renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn() });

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

    it('saves the new name when editing is submitted', async () => {
      const renameRoutine = jest.fn();
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine,
        loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine,
        loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine,
        loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine,
        loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine,
        loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine,
        loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
      mockUseRoutines.mockReturnValue({
        routines: [morningRoutine],
        isLoading: false,
        moveRoutine: jest.fn(),
        moveTask: jest.fn(),
        renameRoutine,
        loadSampleData: jest.fn(), updateTask: jest.fn(),
      });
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
});
