import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';
import type { Routine } from '../../types/routine';
import NewRoutine from './new';

jest.mock('../../contexts/RoutinesContext');
jest.mock('../../hooks/useNotificationPermission');
jest.mock('../../hooks/useAppColorScheme', () => ({ useAppColorScheme: () => 'light' }));
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

const mockImpactAsync = Haptics.impactAsync as jest.Mock;
const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseNotificationPermission = useNotificationPermission as jest.MockedFunction<typeof useNotificationPermission>;

const blankDraftRoutine: Routine = {
  id: 'new-routine',
  name: '',
  time: '08:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [],
};

const draftWithTasks: Routine = {
  ...blankDraftRoutine,
  name: 'Evening Routine',
  tasks: [
    { id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' },
    { id: 'stretch', name: 'Stretch', durationSeconds: 600, icon: 'stretch' },
  ],
};

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [],
    isLoading: false,
    moveRoutine: jest.fn(),
    deleteRoutine: jest.fn(),
    resetNotificationModesToManual: jest.fn(),
    loadSampleData: jest.fn(),
    draftRoutine: blankDraftRoutine,
    beginRoutineDraft: jest.fn(),
    beginNewRoutineDraft: jest.fn().mockReturnValue(blankDraftRoutine),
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
      <NewRoutine />
    </PaperProvider>,
  );
}

async function pressHardwareBack() {
  const addEventListener = BackHandler.addEventListener as jest.Mock;
  const [, handler] = addEventListener.mock.calls[addEventListener.mock.calls.length - 1];
  let result: boolean | null | undefined;
  await act(async () => {
    result = handler();
  });
  return result;
}

describe('NewRoutine', () => {
  beforeEach(() => {
    jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockUseNotificationPermission.mockReturnValue(true);
    mockRoutines();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('initial state', () => {
    it('starts a new routine draft on mount', async () => {
      const beginNewRoutineDraft = jest.fn().mockReturnValue(blankDraftRoutine);
      mockRoutines({ beginNewRoutineDraft });
      await renderScreen();

      expect(beginNewRoutineDraft).toHaveBeenCalled();
    });

    it('shows an empty, focused name field', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Routine name')).toHaveDisplayValue('');
    });

    it('shows placeholder text in the empty name field', async () => {
      await renderScreen();

      expect(screen.getByPlaceholderText('e.g. Morning routine')).toBeOnTheScreen();
    });

    it('shows the notification chip selected when the draft routine has notifications enabled', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
    });

    it('shows the notification chip deselected when the draft routine has manual notification mode', async () => {
      mockRoutines({ draftRoutine: { ...blankDraftRoutine, notificationMode: 'manual' } });
      await renderScreen();

      expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: false }));
    });

    it('switches the draft to manual notification mode when permission is denied', async () => {
      const updateDraftRoutineSchedule = jest.fn();
      mockUseNotificationPermission.mockReturnValue(false);
      mockRoutines({ updateDraftRoutineSchedule });
      await renderScreen();

      await waitFor(() => expect(updateDraftRoutineSchedule).toHaveBeenCalledWith({ notificationMode: 'manual' }));
    });

    it('does not touch the notification mode when permission is granted', async () => {
      const updateDraftRoutineSchedule = jest.fn();
      mockUseNotificationPermission.mockReturnValue(true);
      mockRoutines({ updateDraftRoutineSchedule });
      await renderScreen();

      expect(updateDraftRoutineSchedule).not.toHaveBeenCalled();
    });

    it('shows the time chip with the default time', async () => {
      await renderScreen();

      await waitFor(() => expect(screen.getByText('8:00 AM')).toBeOnTheScreen());
    });

    it('shows the frequency chip with the default frequency', async () => {
      await renderScreen();

      await waitFor(() => expect(screen.getByText('Every day')).toBeOnTheScreen());
    });

    it('shows an empty task list with a hint to use the add button', async () => {
      await renderScreen();

      expect(screen.getByText('No tasks yet')).toBeOnTheScreen();
      expect(screen.getByText('Tap the + button to add a task.')).toBeOnTheScreen();
    });

    it('renders an accessible add task FAB', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Add task')).toBeOnTheScreen();
    });

    it('does not render a delete routine action', async () => {
      await renderScreen();

      expect(screen.queryByLabelText('Delete routine')).toBeNull();
    });
  });

  describe('entering a name', () => {
    it('calls renameDraftRoutine as the user types, without navigating or persisting', async () => {
      const renameDraftRoutine = jest.fn();
      const saveRoutineDraft = jest.fn();
      mockRoutines({ renameDraftRoutine, saveRoutineDraft });
      await renderScreen();

      fireEvent.changeText(screen.getByLabelText('Routine name'), 'Evening Routine');

      expect(renameDraftRoutine).toHaveBeenCalledWith('Evening Routine');
      expect(saveRoutineDraft).not.toHaveBeenCalled();
    });

    it('allows the name field to be cleared without a validation error', async () => {
      const renameDraftRoutine = jest.fn();
      mockRoutines({ renameDraftRoutine });
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.changeText(input, '');

      await waitFor(() => expect(screen.getByDisplayValue('')).toBeOnTheScreen());
      expect(renameDraftRoutine).toHaveBeenLastCalledWith('');
      expect(screen.queryByText("Routine name can't be empty")).toBeNull();
    });
  });

  describe('saving', () => {
    it('saves the draft and navigates to the new routine when the appbar Save action is pressed', async () => {
      const replace = jest.fn();
      const saveRoutineDraft = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn(), replace } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ saveRoutineDraft });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Save routine'));

      expect(saveRoutineDraft).toHaveBeenCalled();
      expect(replace).toHaveBeenCalledWith(`/routine/${blankDraftRoutine.id}`);
    });
  });

  describe('adding a task', () => {
    it('navigates to the add task screen', async () => {
      const push = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push, replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Add task'));

      expect(push).toHaveBeenCalledWith(`/routine/${blankDraftRoutine.id}/task/new`);
    });
  });

  describe('reordering tasks', () => {
    it('shows a delete control and reorder actions for each task', async () => {
      mockRoutines({ draftRoutine: draftWithTasks });
      await renderScreen();

      expect(screen.getByLabelText('Delete Wake up')).toBeOnTheScreen();
      expect(screen.getByLabelText('Delete Stretch')).toBeOnTheScreen();
    });

    it('calls moveDraftTask when a task is moved down via the accessibility action', async () => {
      const moveDraftTask = jest.fn();
      mockRoutines({ draftRoutine: draftWithTasks, moveDraftTask });
      await renderScreen();

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'accessibilityAction', { nativeEvent: { actionName: 'moveDown' } });

      expect(moveDraftTask).toHaveBeenCalledWith(0, 1);
    });
  });

  describe('deleting a task', () => {
    it('shows a confirmation dialog when a task delete control is pressed', async () => {
      mockRoutines({ draftRoutine: draftWithTasks });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));

      expect(await screen.findByText('Delete this task?')).toBeOnTheScreen();
    });

    it('keeps the task when the dialog is cancelled', async () => {
      const deleteDraftTask = jest.fn();
      mockRoutines({ draftRoutine: draftWithTasks, deleteDraftTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(deleteDraftTask).not.toHaveBeenCalled();
    });

    it('deletes the task from the draft and triggers a haptic when confirmed', async () => {
      const deleteDraftTask = jest.fn();
      mockRoutines({ draftRoutine: draftWithTasks, deleteDraftTask });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Delete'));

      expect(deleteDraftTask).toHaveBeenCalledWith('wake');
      expect(mockImpactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
    });

    it('dismisses the confirmation dialog instead of showing the discard dialog when the hardware back button is pressed while it is open', async () => {
      mockRoutines({ draftRoutine: draftWithTasks });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));
      await screen.findByText('Delete this task?');

      const handled = await pressHardwareBack();

      expect(handled).toBe(true);
      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });
  });

  describe('unsaved changes warning', () => {
    it('shows a warning dialog instead of navigating back, even with no changes made', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(back).not.toHaveBeenCalled();
    });

    it('shows the warning dialog when the hardware back button is pressed', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      const handled = await pressHardwareBack();

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('keeps the user on the screen when Cancel is pressed', async () => {
      const back = jest.fn();
      const discardRoutineDraft = jest.fn();
      const saveRoutineDraft = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ discardRoutineDraft, saveRoutineDraft });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(back).not.toHaveBeenCalled();
      expect(discardRoutineDraft).not.toHaveBeenCalled();
      expect(saveRoutineDraft).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });

    it('discards without persisting and navigates back when Discard is pressed', async () => {
      const back = jest.fn();
      const discardRoutineDraft = jest.fn();
      const saveRoutineDraft = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ discardRoutineDraft, saveRoutineDraft });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Discard'));

      expect(discardRoutineDraft).toHaveBeenCalled();
      expect(saveRoutineDraft).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('saves the draft and navigates to the home screen when Save is pressed in the dialog', async () => {
      const replace = jest.fn();
      const saveRoutineDraft = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn(), replace } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ saveRoutineDraft });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Save'));

      expect(saveRoutineDraft).toHaveBeenCalled();
      expect(replace).toHaveBeenCalledWith('/');
    });

    it('closes the time sheet instead of showing the dialog when the hardware back button is pressed while it is open', async () => {
      await renderScreen();

      fireEvent.press(await screen.findByLabelText('Edit notification time'));
      await screen.findByLabelText('Hour');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Hour')).toBeNull();
      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(handled).toBe(true);
    });

    it('closes the frequency sheet instead of showing the dialog when the hardware back button is pressed while it is open', async () => {
      await renderScreen();

      fireEvent.press(await screen.findByLabelText('Edit notification frequency'));
      await screen.findByLabelText('Monday');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Monday')).toBeNull();
      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(handled).toBe(true);
    });
  });
});
