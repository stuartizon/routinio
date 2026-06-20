import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { getTaskIcon } from '../../../../constants/taskIcons';
import type { Routine } from '../../../../types/routine';
import TaskDetail from './[taskId]';

jest.mock('../../../../contexts/RoutinesContext');
jest.mock('../../../../hooks/useAppColorScheme', () => ({ useAppColorScheme: () => 'light' }));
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
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [
    { id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' },
    { id: 'stretch', name: 'Stretch', durationSeconds: 600, icon: 'stretch' },
  ],
};

function cloneRoutine(routine: Routine): Routine {
  return { ...routine, tasks: routine.tasks.map((task) => ({ ...task })) };
}

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [morningRoutine],
    isLoading: false,
    moveRoutine: jest.fn(),
    beginNewRoutineDraft: jest.fn(),
    deleteRoutine: jest.fn(),
    resetNotificationModesToManual: jest.fn(),
    draftRoutine: cloneRoutine(morningRoutine),
    beginRoutineDraft: jest.fn(),
    discardRoutineDraft: jest.fn(),
    saveRoutineDraft: jest.fn(),
    renameDraftRoutine: jest.fn(),
    updateDraftRoutineSchedule: jest.fn(),
    moveDraftTask: jest.fn(),
    addDraftTask: jest.fn(),
    updateDraftTask: jest.fn(),
    deleteDraftTask: jest.fn(),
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

  it('renders the task name in an always-editable field', async () => {
    await renderScreen();

    expect(screen.getByLabelText('Task name')).toHaveDisplayValue('Wake up');
  });

  it('renders the duration on the chip', async () => {
    await renderScreen();

    expect(within(screen.getByLabelText('Edit task duration')).getByText('5 min')).toBeOnTheScreen();
  });

  it('renders the task icon', async () => {
    await renderScreen();

    expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('alarm-clock')?.source);
  });

  it('has a back button that navigates back', async () => {
    const back = jest.fn();
    mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Back'));

    expect(back).toHaveBeenCalled();
  });

  it('navigates back directly after a change has already been persisted', async () => {
    const back = jest.fn();
    const updateDraftTask = jest.fn();
    mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockRoutines({ updateDraftTask });
    await renderScreen();

    await fireEvent.press(screen.getByLabelText('Edit task duration'));
    await fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent.press(screen.getByLabelText('Close duration picker'));
    fireEvent.press(screen.getByLabelText('Back'));

    expect(screen.queryByText('Discard changes?')).toBeNull();
    expect(back).toHaveBeenCalled();
  });

  it('does not crash if the task is not found', async () => {
    mockUseLocalSearchParams.mockReturnValue({ id: 'morning', taskId: 'missing' });

    await renderScreen();

    expect(screen.getByLabelText('Back')).toBeOnTheScreen();
  });

  describe('editing the task name', () => {
    it('shows placeholder text in the name field', async () => {
      await renderScreen();

      expect(screen.getByPlaceholderText('e.g. Brush teeth')).toBeOnTheScreen();
    });

    it('does not show a delete or edit control next to the name', async () => {
      await renderScreen();

      expect(screen.queryByLabelText('Edit task name')).toBeNull();
    });

    it('updates the displayed name and persists it on every keystroke', async () => {
      const updateDraftTask = jest.fn();
      mockRoutines({ updateDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Wake up slowly');

      await waitFor(() => expect(screen.getByDisplayValue('Wake up slowly')).toBeOnTheScreen());
      expect(updateDraftTask).toHaveBeenCalledWith('wake', { name: 'Wake up slowly' });
    });

    it('persists a whitespace-only name as typed, with no validation error', async () => {
      const updateDraftTask = jest.fn();
      mockRoutines({ updateDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, '   ');

      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      expect(screen.queryByText("Task name can't be empty")).toBeNull();
      expect(updateDraftTask).toHaveBeenCalledWith('wake', { name: '   ' });
    });

    it('persists an empty name and navigates back directly when navigating back after clearing the name field', async () => {
      const back = jest.fn();
      const updateDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, '');
      await waitFor(() => expect(screen.getByDisplayValue('')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));

      expect(updateDraftTask).toHaveBeenCalledWith('wake', { name: '' });
      expect(back).toHaveBeenCalled();
    });
  });

  describe('icon', () => {
    it('expands the icon picker when the icon preview is pressed', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));

      expect(screen.getByPlaceholderText('Search icons')).toBeOnTheScreen();
    });

    it('updates the icon preview and persists it when an icon is selected', async () => {
      const updateDraftTask = jest.fn();
      mockRoutines({ updateDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      await fireEvent.press(screen.getByLabelText('Bed icon'));

      expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('bed')?.source);
      expect(screen.queryByPlaceholderText('Search icons')).toBeNull();
      expect(updateDraftTask).toHaveBeenCalledWith('wake', { icon: 'bed' });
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

    it('closes the icon picker when the scrim is pressed without persisting', async () => {
      const back = jest.fn();
      const updateDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      await fireEvent.press(screen.getByLabelText('Close icon picker'));

      expect(screen.queryByPlaceholderText('Search icons')).toBeNull();
      expect(updateDraftTask).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
    });
  });

  describe('duration picker', () => {
    it('opens the duration picker sheet when the chip is pressed', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));

      expect(screen.getByLabelText('Hours')).toBeOnTheScreen();
    });

    it('closes the duration picker sheet when the hardware back button is pressed', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Hours')).toBeNull();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('decreases the minutes and persists the new duration', async () => {
      const updateDraftTask = jest.fn();
      mockRoutines({ updateDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      await fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });

      expect(screen.getByLabelText('Minutes').props.accessibilityValue).toMatchObject({ now: 4 });
      expect(updateDraftTask).toHaveBeenCalledWith('wake', { durationSeconds: 240 });
    });

    it('increases the minutes and persists the new duration', async () => {
      const updateDraftTask = jest.fn();
      mockRoutines({ updateDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      await fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });

      expect(screen.getByLabelText('Minutes').props.accessibilityValue).toMatchObject({ now: 6 });
      expect(updateDraftTask).toHaveBeenCalledWith('wake', { durationSeconds: 360 });
    });
  });

  describe('selecting a suggested task', () => {
    it('persists the suggestion values without navigating back', async () => {
      const back = jest.fn();
      const updateDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ updateDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Make bed suggestion, 2 min'));

      expect(screen.getByLabelText('Task name')).toHaveDisplayValue('Make bed');
      expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('bed')?.source);
      expect(within(screen.getByLabelText('Edit task duration')).getByText('2 min')).toBeOnTheScreen();
      expect(updateDraftTask).toHaveBeenCalledWith('wake', { name: 'Make bed', icon: 'bed', durationSeconds: 120 });
      expect(back).not.toHaveBeenCalled();
    });

    it('replaces any name, icon, or duration entered before the suggestion was picked', async () => {
      const updateDraftTask = jest.fn();
      mockRoutines({ updateDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Something else');
      await waitFor(() => expect(screen.getByDisplayValue('Something else')).toBeOnTheScreen());

      await fireEvent.press(screen.getByLabelText('Make bed suggestion, 2 min'));

      expect(screen.getByLabelText('Task name')).toHaveDisplayValue('Make bed');
      expect(updateDraftTask).toHaveBeenCalledWith('wake', { name: 'Make bed', icon: 'bed', durationSeconds: 120 });
    });
  });

  describe('deleting the task', () => {
    it('does not render a delete action, since deletion is handled from the routine edit screen', async () => {
      await renderScreen();

      expect(screen.queryByText('Delete task')).toBeNull();
    });
  });
});
