import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { getTaskIcon } from '../../../../constants/taskIcons';
import type { Routine } from '../../../../types/routine';
import TaskDetail from './[taskId]';

jest.mock('../../../../contexts/RoutinesContext');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

const mockImpactAsync = Haptics.impactAsync as jest.Mock;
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

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [morningRoutine],
    isLoading: false,
    moveRoutine: jest.fn(),
    moveTask: jest.fn(),
    renameRoutine: jest.fn(),
    addRoutine: jest.fn(),
    updateTask: jest.fn(),
    addTask: jest.fn(),
    deleteTask: jest.fn(),
    deleteRoutine: jest.fn(),
    loadSampleData: jest.fn(),
    ...overrides,
  });
}

function renderScreen() {
  return render(
    <PaperProvider>
      <TaskDetail />
    </PaperProvider>,
  );
}

describe('TaskDetail', () => {
  beforeEach(() => {
    jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    mockUseLocalSearchParams.mockReturnValue({ id: 'morning', taskId: 'wake' });
    mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockRoutines();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders the task name', async () => {
    await renderScreen();

    expect(screen.getByText('Wake up')).toBeOnTheScreen();
  });

  it('renders the duration', async () => {
    await renderScreen();

    expect(screen.getByText('5 min')).toBeOnTheScreen();
  });

  it('renders the task icon', async () => {
    await renderScreen();

    expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('alarm-clock')?.source);
  });

  it('has a back button that navigates back when there are no unsaved changes', async () => {
    const back = jest.fn();
    mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Back'));

    expect(back).toHaveBeenCalled();
  });

  it('does not crash if the task is not found', async () => {
    mockUseLocalSearchParams.mockReturnValue({ id: 'morning', taskId: 'missing' });

    await renderScreen();

    expect(screen.getByLabelText('Back')).toBeOnTheScreen();
  });

  describe('editing the task name', () => {
    it('has an accessible edit control', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Edit task name')).toBeOnTheScreen();
    });

    it('shows an editable field pre-filled with the current name when pressed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));

      await waitFor(() => expect(screen.getByDisplayValue('Wake up')).toBeOnTheScreen());
    });

    it('updates the displayed name when editing is submitted, without persisting', async () => {
      const updateTask = jest.fn();
      mockRoutines({ updateTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, 'Wake up slowly');
      await waitFor(() => expect(screen.getByDisplayValue('Wake up slowly')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');

      await waitFor(() => expect(screen.getByText('Wake up slowly')).toBeOnTheScreen());
      expect(updateTask).not.toHaveBeenCalled();
    });

    it('updates the displayed name when the field loses focus, without persisting', async () => {
      const updateTask = jest.fn();
      mockRoutines({ updateTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, 'Wake up slowly');
      await waitFor(() => expect(screen.getByDisplayValue('Wake up slowly')).toBeOnTheScreen());
      fireEvent(input, 'blur');

      await waitFor(() => expect(screen.getByText('Wake up slowly')).toBeOnTheScreen());
      expect(updateTask).not.toHaveBeenCalled();
    });

    it('shows a validation error and does not update the name when cleared', async () => {
      const updateTask = jest.fn();
      mockRoutines({ updateTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');

      await waitFor(() => expect(screen.getByText("Task name can't be empty")).toBeOnTheScreen());
      expect(updateTask).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Task name')).toBeOnTheScreen();
    });

    it('commits the edited name and hides the editable field when the icon preview is pressed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, 'Wake up slowly');
      await waitFor(() => expect(screen.getByDisplayValue('Wake up slowly')).toBeOnTheScreen());
      await fireEvent.press(screen.getByLabelText('Choose task icon'));

      expect(screen.getByText('Wake up slowly')).toBeOnTheScreen();
      expect(screen.queryByLabelText('Task name')).toBeNull();
    });

    it('commits the edited name and hides the editable field when a duration button is pressed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, 'Wake up slowly');
      await waitFor(() => expect(screen.getByDisplayValue('Wake up slowly')).toBeOnTheScreen());
      await fireEvent.press(screen.getByLabelText('Increase duration'));

      expect(screen.getByText('Wake up slowly')).toBeOnTheScreen();
      expect(screen.queryByLabelText('Task name')).toBeNull();
    });

    it('keeps the editable field with a validation error when the icon preview is pressed while the name is cleared', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      await fireEvent.press(screen.getByLabelText('Choose task icon'));

      expect(screen.getByText("Task name can't be empty")).toBeOnTheScreen();
      expect(screen.getByLabelText('Task name')).toBeOnTheScreen();
    });

    it('does not show a warning or persist when navigating back after clearing the name field', async () => {
      const back = jest.fn();
      const updateTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));

      expect(updateTask).not.toHaveBeenCalled();
      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(back).toHaveBeenCalled();
    });
  });

  describe('icon', () => {
    it('expands the icon picker when the icon preview is pressed', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));

      expect(screen.getByPlaceholderText('Search icons')).toBeOnTheScreen();
    });

    it('updates the icon preview and collapses the picker when an icon is selected, without persisting', async () => {
      const updateTask = jest.fn();
      mockRoutines({ updateTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      await fireEvent.press(screen.getByLabelText('Bed icon'));

      expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('bed')?.source);
      expect(screen.queryByPlaceholderText('Search icons')).toBeNull();
      expect(updateTask).not.toHaveBeenCalled();
    });

    it('closes the icon picker instead of navigating back when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      const handled = await pressHardwareBack();

      expect(screen.queryByPlaceholderText('Search icons')).toBeNull();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('closes the icon picker when the scrim is pressed', async () => {
      const back = jest.fn();
      const updateTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      await fireEvent.press(screen.getByLabelText('Close icon picker'));

      expect(screen.queryByPlaceholderText('Search icons')).toBeNull();
      expect(updateTask).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
    });
  });

  describe('duration stepper', () => {
    it('decreases the displayed duration without persisting', async () => {
      const updateTask = jest.fn();
      mockRoutines({ updateTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Decrease duration'));

      expect(screen.getByText('4 min 30 sec')).toBeOnTheScreen();
      expect(updateTask).not.toHaveBeenCalled();
    });

    it('increases the displayed duration without persisting', async () => {
      const updateTask = jest.fn();
      mockRoutines({ updateTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));

      expect(screen.getByText('5 min 30 sec')).toBeOnTheScreen();
      expect(updateTask).not.toHaveBeenCalled();
    });

    it('disables the minus button at the 30 second minimum', async () => {
      const routineWithShortTask: Routine = {
        ...morningRoutine,
        tasks: [{ id: 'wake', name: 'Wake up', durationMinutes: 0.5, icon: 'alarm-clock' }],
      };
      mockRoutines({ routines: [routineWithShortTask] });

      await renderScreen();

      expect(screen.getByLabelText('Decrease duration')).toBeDisabled();
    });
  });

  describe('saving changes', () => {
    it('renders an accessible save action', async () => {
      await renderScreen();

      expect(screen.getByRole('button', { name: 'Save task' })).toBeOnTheScreen();
    });

    it('persists all draft changes and navigates back when the save action is pressed', async () => {
      const back = jest.fn();
      const updateTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, 'Wake up slowly');
      await waitFor(() => expect(screen.getByDisplayValue('Wake up slowly')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');
      await waitFor(() => expect(screen.getByText('Wake up slowly')).toBeOnTheScreen());

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      await fireEvent.press(screen.getByLabelText('Bed icon'));

      await fireEvent.press(screen.getByLabelText('Increase duration'));

      fireEvent.press(screen.getByRole('button', { name: 'Save task' }));

      expect(updateTask).toHaveBeenCalledWith('morning', 'wake', {
        name: 'Wake up slowly',
        icon: 'bed',
        durationMinutes: 5.5,
      });
      expect(back).toHaveBeenCalled();
    });

    it('disables the save action while the name field is empty', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());

      expect(screen.getByRole('button', { name: 'Save task' })).toBeDisabled();
    });

    it('disables the save action when there are no unsaved changes', async () => {
      await renderScreen();

      expect(screen.getByRole('button', { name: 'Save task' })).toBeDisabled();
    });

    it('enables the save action once a change is made', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));

      expect(screen.getByRole('button', { name: 'Save task' })).toBeEnabled();
    });
  });

  describe('unsaved changes warning', () => {
    it('shows a warning dialog instead of navigating back when there are unsaved changes', async () => {
      const back = jest.fn();
      const updateTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));
      fireEvent.press(screen.getByLabelText('Back'));

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(back).not.toHaveBeenCalled();
      expect(updateTask).not.toHaveBeenCalled();
    });

    it('treats an in-progress name edit as an unsaved change when navigating back', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Edit task name'));
      const input = await screen.findByLabelText('Task name');
      fireEvent.changeText(input, 'Wake up slowly');
      await waitFor(() => expect(screen.getByDisplayValue('Wake up slowly')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(back).not.toHaveBeenCalled();
    });

    it('keeps the user on the screen and preserves the draft when Cancel is pressed', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(back).not.toHaveBeenCalled();
      expect(screen.getByText('5 min 30 sec')).toBeOnTheScreen();
    });

    it('discards changes and navigates back when Discard is pressed', async () => {
      const back = jest.fn();
      const updateTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Discard'));

      expect(updateTask).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('saves changes and navigates back when Save is pressed', async () => {
      const back = jest.fn();
      const updateTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Save'));

      expect(updateTask).toHaveBeenCalledWith('morning', 'wake', {
        name: 'Wake up',
        icon: 'alarm-clock',
        durationMinutes: 5.5,
      });
      expect(back).toHaveBeenCalled();
    });

    it('shows the warning dialog when the hardware back button is pressed with unsaved changes', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));
      const handled = await pressHardwareBack();

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('dismisses the dialog when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));
      await pressHardwareBack();
      await screen.findByText('Discard changes?');
      const handled = await pressHardwareBack();

      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });
  });

  describe('deleting the task', () => {
    it('renders an accessible delete action', async () => {
      await renderScreen();

      expect(screen.getByText('Delete task')).toBeOnTheScreen();
    });

    it('shows a confirmation dialog when the delete action is pressed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByText('Delete task'));

      expect(await screen.findByText('Delete this task?')).toBeOnTheScreen();
    });

    it('keeps the task and stays on the screen when the dialog is cancelled', async () => {
      const back = jest.fn();
      const deleteTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ deleteTask });
      await renderScreen();

      fireEvent.press(screen.getByText('Delete task'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(deleteTask).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
      expect(screen.getByText('Wake up')).toBeOnTheScreen();
    });

    it('deletes the task and navigates back when confirmed', async () => {
      const back = jest.fn();
      const deleteTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ deleteTask });
      await renderScreen();

      fireEvent.press(screen.getByText('Delete task'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Delete'));

      expect(deleteTask).toHaveBeenCalledWith('morning', 'wake');
      expect(back).toHaveBeenCalled();
    });

    it('triggers a light impact haptic when the deletion is confirmed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByText('Delete task'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Delete'));

      expect(mockImpactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
    });

    it('does not show the unsaved changes dialog when navigating back after deleting', async () => {
      const back = jest.fn();
      const deleteTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ deleteTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Increase duration'));
      fireEvent.press(screen.getByText('Delete task'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Delete'));

      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(back).toHaveBeenCalled();
    });
  });
});
