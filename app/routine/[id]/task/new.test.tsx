import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { BackHandler } from 'react-native';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { getTaskIcon } from '../../../../constants/taskIcons';
import type { Routine } from '../../../../types/routine';
import AddTask from './new';

jest.mock('../../../../contexts/RoutinesContext');
jest.mock('../../../../hooks/useAppColorScheme', () => ({ useAppColorScheme: () => 'light' }));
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
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [
    { id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' },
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
      <AddTask />
    </PaperProvider>,
  );
}

describe('AddTask', () => {
  beforeEach(() => {
    jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    mockUseLocalSearchParams.mockReturnValue({ id: 'morning' });
    mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockRoutines();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('does not crash if the routine is not found', async () => {
    mockRoutines({ draftRoutine: null });

    await renderScreen();

    expect(screen.getByLabelText('Back')).toBeOnTheScreen();
  });

  describe('initial state', () => {
    it('shows an empty name field', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Task name')).toHaveDisplayValue('');
    });

    it('shows placeholder text in the empty name field', async () => {
      await renderScreen();

      expect(screen.getByPlaceholderText('e.g. Brush teeth')).toBeOnTheScreen();
    });

    it('shows the placeholder text in a lighter grey', async () => {
      await renderScreen();

      await waitFor(() =>
        expect(screen.getByPlaceholderText('e.g. Brush teeth').props.placeholderTextColor)
          .toBe(MD3LightTheme.colors.outline),
      );
    });

    it('renders the default icon', async () => {
      await renderScreen();

      expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('star')?.source);
    });

    it('renders the default duration on the chip', async () => {
      await renderScreen();

      expect(within(screen.getByLabelText('Edit task duration')).getByText('1 min')).toBeOnTheScreen();
    });

    it('does not render a save action', async () => {
      await renderScreen();

      expect(screen.queryByLabelText('Save task')).toBeNull();
    });
  });

  describe('entering a name', () => {
    it('updates the displayed name without persisting it yet', async () => {
      const addDraftTask = jest.fn();
      mockRoutines({ addDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');

      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      expect(addDraftTask).not.toHaveBeenCalled();
    });

    it('keeps the name field as a plain text input, with no separate edit control', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');

      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      expect(screen.queryByLabelText('Edit task name')).toBeNull();
    });
  });

  describe('icon', () => {
    it('updates the icon preview when an icon is selected, without persisting', async () => {
      const addDraftTask = jest.fn();
      mockRoutines({ addDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      await fireEvent.press(screen.getByLabelText('Bed icon'));

      expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('bed')?.source);
      expect(addDraftTask).not.toHaveBeenCalled();
    });

    it('triggers a light impact haptic when the icon preview is pressed', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));

      expect(mockImpactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
    });
  });

  describe('duration picker', () => {
    it('opens the duration picker sheet when the chip is pressed', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));

      expect(screen.getByLabelText('Hours')).toBeOnTheScreen();
    });

    it('closes the duration picker sheet when the scrim is pressed', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      await fireEvent.press(screen.getByLabelText('Close duration picker'));

      expect(screen.queryByLabelText('Hours')).toBeNull();
    });

    it('increases the displayed duration without persisting', async () => {
      const addDraftTask = jest.fn();
      mockRoutines({ addDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      await fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });

      expect(screen.getByLabelText('Minutes').props.accessibilityValue).toMatchObject({ now: 2 });
      expect(addDraftTask).not.toHaveBeenCalled();
    });
  });

  describe('deleting', () => {
    it('does not render a delete action', async () => {
      await renderScreen();

      expect(screen.queryByText('Delete task')).toBeNull();
    });
  });

  describe('selecting a suggested task', () => {
    it('fills in the fields with the suggestion values without committing or navigating', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Make bed suggestion, 2 min'));

      expect(screen.getByLabelText('Task name')).toHaveDisplayValue('Make bed');
      expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('bed')?.source);
      expect(within(screen.getByLabelText('Edit task duration')).getByText('2 min')).toBeOnTheScreen();
      expect(addDraftTask).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
    });

    it('overwrites any name, icon, or duration entered before the suggestion was picked', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Something else');
      await waitFor(() => expect(screen.getByDisplayValue('Something else')).toBeOnTheScreen());

      await fireEvent.press(screen.getByLabelText('Make bed suggestion, 2 min'));

      expect(screen.getByLabelText('Task name')).toHaveDisplayValue('Make bed');
    });

    it('commits the suggestion values when the user then navigates back themselves', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Make bed suggestion, 2 min'));
      fireEvent.press(screen.getByLabelText('Back'));

      expect(addDraftTask).toHaveBeenCalledWith({ name: 'Make bed', icon: 'bed', durationSeconds: 120 });
      expect(back).toHaveBeenCalled();
    });
  });

  describe('leaving the screen', () => {
    it('closes an open icon picker on hardware back instead of committing or navigating', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      const handled = await pressHardwareBack();

      expect(screen.queryByPlaceholderText('Search icons')).toBeNull();
      expect(addDraftTask).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('closes an open duration picker on appbar back instead of committing or navigating', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      await fireEvent.press(screen.getByLabelText('Back'));

      expect(screen.queryByLabelText('Hours')).toBeNull();
      expect(addDraftTask).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
    });

    it('commits the task with default values and navigates back when nothing was changed', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));

      expect(addDraftTask).toHaveBeenCalledWith({ name: '', icon: 'star', durationSeconds: 60 });
      expect(back).toHaveBeenCalled();
    });

    it('commits the task with the entered values and navigates back on appbar back', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      await fireEvent.press(screen.getByLabelText('Choose task icon'));
      await fireEvent.press(screen.getByLabelText('Bed icon'));
      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      await fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
      await fireEvent.press(screen.getByLabelText('Close duration picker'));

      fireEvent.press(screen.getByLabelText('Back'));

      expect(addDraftTask).toHaveBeenCalledWith({
        name: 'Brush teeth',
        icon: 'bed',
        durationSeconds: 120,
      });
      expect(back).toHaveBeenCalled();
    });

    it('commits the task and navigates back on hardware back', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());

      const handled = await pressHardwareBack();

      expect(addDraftTask).toHaveBeenCalledWith({ name: 'Brush teeth', icon: 'star', durationSeconds: 60 });
      expect(back).toHaveBeenCalled();
      expect(handled).toBe(true);
    });
  });
});
