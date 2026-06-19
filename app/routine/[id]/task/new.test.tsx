import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { BackHandler } from 'react-native';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../../../contexts/RoutinesContext';
import { getTaskIcon } from '../../../../constants/taskIcons';
import type { Routine } from '../../../../types/routine';
import AddTask from './new';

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
    addRoutine: jest.fn(),
    deleteRoutine: jest.fn(),
    resetNotificationModesToManual: jest.fn(),
    loadSampleData: jest.fn(),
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
    it('shows an empty, focused name field', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Task name')).toHaveDisplayValue('');
    });

    it('does not show a validation error for the empty name', async () => {
      await renderScreen();

      expect(screen.queryByText("Task name can't be empty")).toBeNull();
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

      expect(screen.getByTestId('task-icon-preview').props.source).toEqual(getTaskIcon('check-mark')?.source);
    });

    it('renders the default duration on the chip', async () => {
      await renderScreen();

      expect(screen.getByText('1 min')).toBeOnTheScreen();
    });

    it('disables the save action while the name is empty', async () => {
      await renderScreen();

      expect(screen.getByRole('button', { name: 'Save task' })).toBeDisabled();
    });
  });

  describe('entering a name', () => {
    it('enables the save action once a name is typed, without requiring the field to be committed', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());

      expect(screen.getByRole('button', { name: 'Save task' })).toBeEnabled();
    });

    it('shows a validation error once the name field is cleared after being typed in', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      fireEvent.changeText(input, '');

      await waitFor(() => expect(screen.getByText("Task name can't be empty")).toBeOnTheScreen());
      expect(screen.getByRole('button', { name: 'Save task' })).toBeDisabled();
    });

    it('switches to display mode with an edit control once a name is committed', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');

      await waitFor(() => expect(screen.getByText('Brush teeth')).toBeOnTheScreen());
      expect(screen.getByLabelText('Edit task name')).toBeOnTheScreen();
    });

    it('disables the save action when a committed name is re-edited and cleared', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');
      await waitFor(() => expect(screen.getByText('Brush teeth')).toBeOnTheScreen());

      fireEvent.press(screen.getByLabelText('Edit task name'));
      await waitFor(() => expect(screen.getByLabelText('Task name')).toBeOnTheScreen());
      fireEvent.changeText(screen.getByLabelText('Task name'), '');

      await waitFor(() => expect(screen.getByText("Task name can't be empty")).toBeOnTheScreen());
      expect(screen.getByRole('button', { name: 'Save task' })).toBeDisabled();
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

    it('keeps the name field editable and shows a validation error when the icon preview is pressed before typing a name', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Choose task icon'));

      expect(screen.getByLabelText('Task name')).toBeOnTheScreen();
      await waitFor(() => expect(screen.getByText("Task name can't be empty")).toBeOnTheScreen());
    });

    it('commits the typed name and switches to display mode when the icon preview is pressed', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      await fireEvent.press(screen.getByLabelText('Choose task icon'));

      expect(screen.getByText('Brush teeth')).toBeOnTheScreen();
      expect(screen.queryByLabelText('Task name')).toBeNull();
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

    it('shows a validation error when the duration chip is pressed before typing a name', async () => {
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));

      await waitFor(() => expect(screen.getByText("Task name can't be empty")).toBeOnTheScreen());
    });

    it('commits the typed name and switches to display mode when the duration chip is pressed', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      await fireEvent.press(screen.getByLabelText('Edit task duration'));

      expect(screen.getByText('Brush teeth')).toBeOnTheScreen();
      expect(screen.queryByLabelText('Task name')).toBeNull();
    });

    it('decreases the displayed duration without persisting', async () => {
      const addDraftTask = jest.fn();
      mockRoutines({ addDraftTask });
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Edit task duration'));
      await fireEvent(screen.getByLabelText('Minutes'), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });

      expect(screen.getByLabelText('Minutes').props.accessibilityValue).toMatchObject({ now: 0 });
      expect(addDraftTask).not.toHaveBeenCalled();
    });
  });

  describe('saving', () => {
    it('creates the task with the entered values and navigates back when Save is pressed', async () => {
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

      fireEvent.press(screen.getByRole('button', { name: 'Save task' }));

      expect(addDraftTask).toHaveBeenCalledWith({
        name: 'Brush teeth',
        icon: 'bed',
        durationSeconds: 120,
      });
      expect(back).toHaveBeenCalled();
    });
  });

  describe('discard action', () => {
    it('renders an accessible discard action that navigates back without persisting', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      fireEvent.press(screen.getByRole('button', { name: 'Discard' }));

      expect(addDraftTask).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('does not render a delete action', async () => {
      await renderScreen();

      expect(screen.queryByText('Delete task')).toBeNull();
    });
  });

  describe('unsaved changes warning', () => {
    it('shows a warning dialog instead of navigating back, even with no changes made', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(back).not.toHaveBeenCalled();
    });

    it('shows the warning dialog when the hardware back button is pressed', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      const handled = await pressHardwareBack();

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('keeps the user on the screen and preserves the draft when Cancel is pressed', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(back).not.toHaveBeenCalled();
      expect(screen.getByText('Brush teeth')).toBeOnTheScreen();
    });

    it('discards without persisting and navigates back when Discard is pressed', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      const dialogDiscardButtons = screen.getAllByText('Discard');
      fireEvent.press(dialogDiscardButtons[dialogDiscardButtons.length - 1]);

      expect(addDraftTask).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('disables Save in the dialog while the name is empty', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');

      const dialogSaveButtons = screen.getAllByText('Save');
      expect(dialogSaveButtons[dialogSaveButtons.length - 1]).toBeDisabled();
    });

    it('creates the task and navigates back when Save is pressed in the dialog', async () => {
      const back = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();

      const input = screen.getByLabelText('Task name');
      fireEvent.changeText(input, 'Brush teeth');
      await waitFor(() => expect(screen.getByDisplayValue('Brush teeth')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Save'));

      expect(addDraftTask).toHaveBeenCalledWith({
        name: 'Brush teeth',
        icon: 'check-mark',
        durationSeconds: 60,
      });
      expect(back).toHaveBeenCalled();
    });
  });
});
