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
jest.mock('../../hooks/useAppColorScheme', () => ({ useAppColorScheme: () => 'light' }));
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

async function enterEditMode() {
  await fireEvent.press(screen.getByLabelText('Edit routine'));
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

function cloneRoutine(routine: Routine): Routine {
  return { ...routine, tasks: routine.tasks.map((task) => ({ ...task })) };
}

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [morningRoutine, emptyRoutine],
    isLoading: false,
    moveRoutine: jest.fn(),
    beginNewRoutineDraft: jest.fn(),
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

  describe('view mode', () => {
    it('renders the routine name', async () => {
      await renderScreen();

      expect(screen.getByText('Morning Routine')).toBeOnTheScreen();
    });

    it('truncates a long routine name to a single line', async () => {
      await renderScreen();

      expect(screen.getByText('Morning Routine').props.numberOfLines).toBe(1);
    });

    it('shows "(Untitled routine)" when the routine name is blank', async () => {
      mockUseLocalSearchParams.mockReturnValue({ id: 'blank' });
      mockRoutines({ routines: [morningRoutine, { ...emptyRoutine, id: 'blank', name: '   ' }] });
      await renderScreen();

      expect(screen.getByText('(Untitled routine)')).toBeOnTheScreen();
    });

    it('renders the formatted time as part of the schedule summary', async () => {
      await renderScreen();

      expect(screen.getByText('7:00 AM')).toBeOnTheScreen();
    });

    it('renders the recurrence label as part of the schedule summary', async () => {
      await renderScreen();

      expect(screen.getByText('Every day')).toBeOnTheScreen();
    });

    it('summarizes the schedule under a single accessible label', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Notifies at 7:00 AM, every day')).toBeOnTheScreen();
    });

    it('does not render any editing controls for the name or schedule', async () => {
      await renderScreen();

      expect(screen.queryByLabelText('Routine name')).toBeNull();
      expect(screen.queryByLabelText('Edit notification time')).toBeNull();
      expect(screen.queryByLabelText('Edit notification frequency')).toBeNull();
      expect(screen.queryByLabelText('Enable notification')).toBeNull();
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

    it('shows an empty state with a hint to edit the routine for a routine with no tasks', async () => {
      mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });

      await renderScreen();

      expect(screen.getByText('No tasks yet')).toBeOnTheScreen();
      expect(screen.getByText('Edit this routine to add tasks.')).toBeOnTheScreen();
    });

    it('does not show the empty-routine state for a routine with tasks', async () => {
      await renderScreen();

      expect(screen.queryByText('No tasks yet')).not.toBeOnTheScreen();
    });

    it('renders each task with its name and duration', async () => {
      await renderScreen();

      expect(screen.getByText('Wake up')).toBeOnTheScreen();
      expect(screen.getByText('5 min')).toBeOnTheScreen();
      expect(screen.getByText('Stretch')).toBeOnTheScreen();
      expect(screen.getByText('10 min')).toBeOnTheScreen();
    });

    it('does not render reorder controls for tasks', async () => {
      await renderScreen();

      expect(screen.queryByLabelText('Reorder Wake up')).toBeNull();
      expect(screen.queryByLabelText('Reorder Stretch')).toBeNull();
    });

    it('does not render a FAB to add a task', async () => {
      await renderScreen();

      expect(screen.queryByLabelText('Add task')).toBeNull();
    });

    it('does not render a delete routine action', async () => {
      await renderScreen();

      expect(screen.queryByText('Delete routine')).toBeNull();
    });

    describe('pressing a task', () => {
      it('does not navigate to the task detail screen', async () => {
        const push = jest.fn();
        mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
        await renderScreen();

        await fireEvent.press(screen.getByText('Wake up'));

        expect(push).not.toHaveBeenCalledWith('/routine/morning/task/wake');
      });
    });

    it('has an accessible edit control', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Edit routine')).toBeOnTheScreen();
    });

    it('has an accessible delete control', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Delete routine')).toBeOnTheScreen();
    });

    it('has a back button that navigates back', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await fireEvent.press(screen.getByLabelText('Back'));

      expect(back).toHaveBeenCalled();
    });

    it('does not crash if the routine is not found', async () => {
      mockRoutines({ routines: [] });

      await renderScreen();

      expect(screen.getByLabelText('Back')).toBeOnTheScreen();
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

      it('shows a snackbar prompt to edit the routine when it has no tasks', async () => {
        mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });
        await renderScreen();

        fireEvent.press(screen.getByLabelText('Start Empty Routine'));

        await waitFor(() => expect(screen.getByText(/edit this routine to add/i)).toBeOnTheScreen());
      });

      it('does not navigate to the run screen when the routine has no tasks', async () => {
        const push = jest.fn();
        mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });
        mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
        await renderScreen();

        fireEvent.press(screen.getByLabelText('Start Empty Routine'));

        expect(push).not.toHaveBeenCalledWith('/routine/empty/run');
      });

      it('uses "(Untitled routine)" in the play control label when the routine name is blank', async () => {
        mockUseLocalSearchParams.mockReturnValue({ id: 'blank' });
        mockRoutines({ routines: [morningRoutine, { ...emptyRoutine, id: 'blank', name: '   ' }] });
        await renderScreen();

        expect(screen.getByLabelText('Start (Untitled routine)')).toBeOnTheScreen();
      });
    });
  });

  describe('entering edit mode', () => {
    it('begins a routine draft', async () => {
      const beginRoutineDraft = jest.fn();
      mockRoutines({ beginRoutineDraft });
      await renderScreen();

      await enterEditMode();

      expect(beginRoutineDraft).toHaveBeenCalledWith('morning');
    });

    it('reveals the name edit control', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });

    it('autofocuses the name edit control', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.getByLabelText('Routine name').props.autoFocus).toBe(true);
    });

    it('reveals the schedule editing controls', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.getByLabelText('Enable notification')).toBeOnTheScreen();
      expect(screen.getByLabelText('Edit notification time')).toBeOnTheScreen();
      expect(screen.getByLabelText('Edit notification frequency')).toBeOnTheScreen();
    });

    it('reveals reorder controls for tasks', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.getByLabelText('Reorder Wake up')).toBeOnTheScreen();
      expect(screen.getByLabelText('Reorder Stretch')).toBeOnTheScreen();
    });

    it('reveals the add task FAB', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.getByLabelText('Add task')).toBeOnTheScreen();
    });

    it('does not reveal a delete routine action', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.queryByLabelText('Delete routine')).toBeNull();
    });

    it('hides the play button and the read-only schedule summary', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.queryByLabelText('Start Morning Routine')).toBeNull();
      expect(screen.queryByLabelText('Notifies at 7:00 AM, every day')).toBeNull();
    });

    it('hides the pencil edit action', async () => {
      await renderScreen();

      await enterEditMode();

      expect(screen.queryByLabelText('Edit routine')).toBeNull();
    });

    it('navigates to the task detail screen when its edit control is pressed', async () => {
      const push = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      await enterEditMode();
      await fireEvent.press(screen.getByLabelText('Edit Wake up'));

      expect(push).toHaveBeenCalledWith('/routine/morning/task/wake');
    });
  });

  describe('saving and discarding the routine draft', () => {
    it('discards the (unchanged) draft and navigates back to the home screen when back is pressed with no changes', async () => {
      const discardRoutineDraft = jest.fn();
      const back = jest.fn();
      mockRoutines({ discardRoutineDraft });
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();
      await enterEditMode();

      await fireEvent.press(screen.getByLabelText('Back'));

      expect(discardRoutineDraft).toHaveBeenCalled();
      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(back).toHaveBeenCalled();
    });

    it('discards the (unchanged) draft and navigates back to the home screen when the hardware back button is pressed with no changes', async () => {
      const discardRoutineDraft = jest.fn();
      const back = jest.fn();
      mockRoutines({ discardRoutineDraft });
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();
      await enterEditMode();

      const handled = await pressHardwareBack();

      expect(discardRoutineDraft).toHaveBeenCalled();
      expect(handled).toBe(true);
      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(back).toHaveBeenCalled();
    });

    it('shows a discard confirmation dialog when back is pressed after a change', async () => {
      mockRoutines({ draftRoutine: { ...cloneRoutine(morningRoutine), name: 'Evening Routine' } });
      await renderScreen();
      await enterEditMode();

      await fireEvent.press(screen.getByLabelText('Back'));

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(screen.getByText("Your changes haven't been saved.")).toBeOnTheScreen();
    });

    it('shows a discard confirmation dialog when the hardware back button is pressed after a change', async () => {
      mockRoutines({ draftRoutine: { ...cloneRoutine(morningRoutine), name: 'Evening Routine' } });
      await renderScreen();
      await enterEditMode();

      const handled = await pressHardwareBack();

      expect(await screen.findByText('Discard changes?')).toBeOnTheScreen();
      expect(handled).toBe(true);
    });

    it('keeps editing and preserves the draft when Cancel is pressed in the dialog', async () => {
      const discardRoutineDraft = jest.fn();
      const saveRoutineDraft = jest.fn();
      mockRoutines({
        draftRoutine: { ...cloneRoutine(morningRoutine), name: 'Evening Routine' },
        discardRoutineDraft,
        saveRoutineDraft,
      });
      await renderScreen();
      await enterEditMode();

      await fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      await fireEvent.press(screen.getByText('Cancel'));

      expect(discardRoutineDraft).not.toHaveBeenCalled();
      expect(saveRoutineDraft).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });

    it('discards the draft and navigates back to the home screen when Discard is pressed in the dialog', async () => {
      const discardRoutineDraft = jest.fn();
      const back = jest.fn();
      mockRoutines({
        draftRoutine: { ...cloneRoutine(morningRoutine), name: 'Evening Routine' },
        discardRoutineDraft,
      });
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();
      await enterEditMode();

      await fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      await fireEvent.press(screen.getByText('Discard'));

      expect(discardRoutineDraft).toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('saves the draft and navigates back to the home screen when Save is pressed in the dialog', async () => {
      const saveRoutineDraft = jest.fn();
      const back = jest.fn();
      mockRoutines({
        draftRoutine: { ...cloneRoutine(morningRoutine), name: 'Evening Routine' },
        saveRoutineDraft,
      });
      mockUseRouter.mockReturnValue({ back, push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();
      await enterEditMode();

      await fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      await fireEvent.press(screen.getByText('Save'));

      expect(saveRoutineDraft).toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('keeps Save enabled in the dialog when the name is blank', async () => {
      mockRoutines({ draftRoutine: { ...cloneRoutine(morningRoutine), name: 'Evening Routine' } });
      await renderScreen();
      await enterEditMode();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, '   ');
      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      await fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');

      expect(screen.getByText('Save')).toBeEnabled();
    });

    it('saves the draft and returns to view mode when the appbar Save action is pressed', async () => {
      const saveRoutineDraft = jest.fn();
      mockRoutines({
        draftRoutine: { ...cloneRoutine(morningRoutine), name: 'Evening Routine' },
        saveRoutineDraft,
      });
      await renderScreen();
      await enterEditMode();

      await fireEvent.press(screen.getByLabelText('Save routine'));

      expect(saveRoutineDraft).toHaveBeenCalled();
      expect(screen.getByLabelText('Edit routine')).toBeOnTheScreen();
      expect(screen.getByLabelText('Start Morning Routine')).toBeOnTheScreen();
    });

    it('keeps the appbar Save action enabled when the name is blank', async () => {
      await renderScreen();
      await enterEditMode();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, '   ');

      await waitFor(() => expect(screen.getByLabelText('Save routine')).toBeEnabled());
    });
  });

  describe('editing the routine name', () => {
    it('shows an editable field pre-filled with the current name', async () => {
      await renderScreen();
      await enterEditMode();

      expect(screen.getByDisplayValue('Morning Routine')).toBeOnTheScreen();
    });

    it('shows placeholder text in the name field', async () => {
      await renderScreen();
      await enterEditMode();

      expect(screen.getByPlaceholderText('e.g. Morning routine')).toBeOnTheScreen();
    });

    it('calls renameDraftRoutine as the user types, without navigating or persisting', async () => {
      const renameDraftRoutine = jest.fn();
      mockRoutines({ renameDraftRoutine });
      await renderScreen();
      await enterEditMode();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');

      expect(renameDraftRoutine).toHaveBeenCalledWith('Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
    });

    it('allows the name to be cleared without showing a validation error', async () => {
      await renderScreen();
      await enterEditMode();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, '   ');

      await waitFor(() => expect(screen.getByDisplayValue('   ')).toBeOnTheScreen());
      expect(screen.queryByText("Routine name can't be empty")).toBeNull();
    });
  });

  describe('editing the time and frequency', () => {
    it('closes the time sheet instead of exiting edit mode when the hardware back button is pressed while it is open', async () => {
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Edit notification time'));
      await screen.findByLabelText('Hour');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Hour')).toBeNull();
      expect(handled).toBe(true);
      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });

    it('closes the frequency sheet instead of exiting edit mode when the hardware back button is pressed while it is open', async () => {
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Edit notification frequency'));
      await screen.findByLabelText('Monday');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Monday')).toBeNull();
      expect(handled).toBe(true);
      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });

    it('calls updateDraftRoutineSchedule with manual when the notification toggle is pressed while on', async () => {
      const updateDraftRoutineSchedule = jest.fn();
      mockRoutines({ updateDraftRoutineSchedule });
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Enable notification'));

      expect(updateDraftRoutineSchedule).toHaveBeenCalledWith({ notificationMode: 'manual' });
    });
  });

  describe('reordering tasks', () => {
    it('omits the Move up action for the first task and Move down for the last', async () => {
      await renderScreen();
      await enterEditMode();

      const firstHandle = screen.getByLabelText('Reorder Wake up');
      const lastHandle = screen.getByLabelText('Reorder Stretch');

      expect(firstHandle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveUp' })]),
      );
      expect(lastHandle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveDown' })]),
      );
    });

    it('calls moveDraftTask when a task is moved down via the accessibility action', async () => {
      const moveDraftTask = jest.fn();
      mockRoutines({ moveDraftTask });
      await renderScreen();
      await enterEditMode();

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveDown' },
      });

      expect(moveDraftTask).toHaveBeenCalledWith(0, 1);
    });

    it('calls moveDraftTask when a task is moved up via the accessibility action', async () => {
      const moveDraftTask = jest.fn();
      mockRoutines({ moveDraftTask });
      await renderScreen();
      await enterEditMode();

      fireEvent(screen.getByLabelText('Reorder Stretch'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveUp' },
      });

      expect(moveDraftTask).toHaveBeenCalledWith(1, 0);
    });
  });

  describe('adding a task', () => {
    it('navigates to the add task screen', async () => {
      const push = jest.fn();
      const addDraftTask = jest.fn();
      mockUseRouter.mockReturnValue({ back: jest.fn(), push } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addDraftTask });
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Add task'));

      expect(addDraftTask).not.toHaveBeenCalled();
      expect(push).toHaveBeenCalledWith('/routine/morning/task/new');
    });

    it('shows an empty state with a hint to use the add button for a routine with no tasks', async () => {
      mockUseLocalSearchParams.mockReturnValue({ id: 'empty' });
      mockRoutines({ draftRoutine: cloneRoutine(emptyRoutine) });
      await renderScreen();
      await enterEditMode();

      expect(screen.getByText('No tasks yet')).toBeOnTheScreen();
      expect(screen.getByText('Tap the + button to add a task.')).toBeOnTheScreen();
    });
  });

  describe('deleting a task', () => {
    it('shows a delete control on each task in edit mode', async () => {
      await renderScreen();
      await enterEditMode();

      expect(screen.getByLabelText('Delete Wake up')).toBeOnTheScreen();
      expect(screen.getByLabelText('Delete Stretch')).toBeOnTheScreen();
    });

    it('does not show a delete control in view mode', async () => {
      await renderScreen();

      expect(screen.queryByLabelText('Delete Wake up')).toBeNull();
    });

    it('shows a confirmation dialog when a task delete control is pressed', async () => {
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));

      expect(await screen.findByText('Delete this task?')).toBeOnTheScreen();
      expect(screen.getByText('This will remove it from the routine.')).toBeOnTheScreen();
    });

    it('keeps the task and stays in edit mode when the dialog is cancelled', async () => {
      const deleteDraftTask = jest.fn();
      mockRoutines({ deleteDraftTask });
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(deleteDraftTask).not.toHaveBeenCalled();
      expect(screen.getByText('Wake up')).toBeOnTheScreen();
    });

    it('deletes the task from the draft when confirmed', async () => {
      const deleteDraftTask = jest.fn();
      mockRoutines({ deleteDraftTask });
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));
      await screen.findByText('Delete this task?');
      fireEvent.press(screen.getByText('Delete'));

      expect(deleteDraftTask).toHaveBeenCalledWith('wake');
    });

    it('dismisses the confirmation dialog instead of exiting edit mode when the hardware back button is pressed while it is open', async () => {
      await renderScreen();
      await enterEditMode();

      fireEvent.press(screen.getByLabelText('Delete Wake up'));
      await screen.findByText('Delete this task?');

      const handled = await pressHardwareBack();

      expect(handled).toBe(true);
      expect(screen.getByLabelText('Routine name')).toBeOnTheScreen();
    });
  });

  describe('deleting the routine', () => {
    it('shows a confirmation dialog when the delete action is pressed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete routine'));

      expect(await screen.findByText('Delete this routine?')).toBeOnTheScreen();
      expect(screen.getByText(/remove all of its tasks/i)).toBeOnTheScreen();
    });

    it('keeps the routine and stays on the screen when the dialog is cancelled', async () => {
      const back = jest.fn();
      const deleteRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ deleteRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete routine'));
      await screen.findByText('Delete this routine?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(deleteRoutine).not.toHaveBeenCalled();
      expect(back).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Edit routine')).toBeOnTheScreen();
    });

    it('deletes the routine and navigates back when confirmed', async () => {
      const back = jest.fn();
      const deleteRoutine = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ deleteRoutine });
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete routine'));
      await screen.findByText('Delete this routine?');
      fireEvent.press(screen.getByText('Delete'));

      expect(deleteRoutine).toHaveBeenCalledWith('morning');
      expect(back).toHaveBeenCalled();
    });

    it('triggers a light impact haptic when the deletion is confirmed', async () => {
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete routine'));
      await screen.findByText('Delete this routine?');
      fireEvent.press(screen.getByText('Delete'));

      expect(mockImpactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
    });

    it('dismisses the dialog instead of navigating back when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Delete routine'));
      await screen.findByText('Delete this routine?');
      const handled = await pressHardwareBack();

      expect(handled).toBe(true);
      expect(back).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Edit routine')).toBeOnTheScreen();
    });
  });
});
