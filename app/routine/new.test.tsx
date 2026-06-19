import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../contexts/RoutinesContext';
import { useNotificationPermission } from '../../hooks/useNotificationPermission';
import type { Routine } from '../../types/routine';
import NewRoutine from './new';

jest.mock('../../contexts/RoutinesContext');
jest.mock('../../hooks/useNotificationPermission');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseNotificationPermission = useNotificationPermission as jest.MockedFunction<typeof useNotificationPermission>;

const newRoutine: Routine = {
  id: 'new-routine',
  name: 'Evening Routine',
  time: '08:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [],
};

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [],
    isLoading: false,
    moveRoutine: jest.fn(),
    addRoutine: jest.fn().mockReturnValue(newRoutine),
    deleteRoutine: jest.fn(),
    resetNotificationModesToManual: jest.fn(),
    draftRoutine: null,
    beginRoutineDraft: jest.fn(),
    discardRoutineDraft: jest.fn(),
    saveRoutineDraft: jest.fn(),
    renameDraftRoutine: jest.fn(),
    updateDraftRoutineSchedule: jest.fn(),
    moveDraftTask: jest.fn(),
    addDraftTask: jest.fn(),
    updateDraftTask: jest.fn(),
    deleteDraftTask: jest.fn(),
    loadSampleData: jest.fn(),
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
    it('shows an empty, focused name field', async () => {
      await renderScreen();

      expect(screen.getByLabelText('Routine name')).toHaveDisplayValue('');
    });

    it('does not show a validation error for the empty name', async () => {
      await renderScreen();

      expect(screen.queryByText("Routine name can't be empty")).toBeNull();
    });

    it('shows placeholder text in the empty name field', async () => {
      await renderScreen();

      expect(screen.getByPlaceholderText('e.g. Morning routine')).toBeOnTheScreen();
    });

    it('shows the notification chip as selected by default when permission is granted', async () => {
      mockUseNotificationPermission.mockReturnValue(true);
      await renderScreen();

      expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
    });

    it('shows the notification chip as deselected by default when permission is denied', async () => {
      mockUseNotificationPermission.mockReturnValue(false);
      await renderScreen();

      await waitFor(() =>
        expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: false })),
      );
    });

    it('shows the notification chip as selected by default when permission is still loading', async () => {
      mockUseNotificationPermission.mockReturnValue(null);
      await renderScreen();

      expect(screen.getByLabelText('Enable notification')).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
    });

    it('shows the time chip with the default time', async () => {
      await renderScreen();

      await waitFor(() => expect(screen.getByText('8:00 AM')).toBeOnTheScreen());
    });

    it('shows the frequency chip with the default frequency', async () => {
      await renderScreen();

      await waitFor(() => expect(screen.getByText('Every day')).toBeOnTheScreen());
    });


    it('disables the save action while the name is empty', async () => {
      await renderScreen();

      expect(screen.getByRole('button', { name: 'Save routine' })).toBeDisabled();
    });
  });

  describe('entering a name', () => {
    it('enables the save action once a name is typed, without requiring the field to be committed', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());

      expect(screen.getByRole('button', { name: 'Save routine' })).toBeEnabled();
    });

    it('shows a validation error once the name field is cleared after being typed in', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.changeText(input, '');

      await waitFor(() => expect(screen.getByText("Routine name can't be empty")).toBeOnTheScreen());
      expect(screen.getByRole('button', { name: 'Save routine' })).toBeDisabled();
    });

    it('switches to display mode with an edit control once a name is committed', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent(input, 'submitEditing');

      await waitFor(() => expect(screen.getByText('Evening Routine')).toBeOnTheScreen());
      expect(screen.getByLabelText('Edit routine name')).toBeOnTheScreen();
    });
  });

  describe('saving', () => {
    it('creates the routine with the entered name and default time, then navigates to it', async () => {
      const replace = jest.fn();
      const addRoutine = jest.fn().mockReturnValue(newRoutine);
      mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn(), replace } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addRoutine });
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.press(screen.getByRole('button', { name: 'Save routine' }));

      expect(addRoutine).toHaveBeenCalledWith({
        name: 'Evening Routine',
        time: '08:00',
        frequency: [0, 1, 2, 3, 4, 5, 6],
        notificationMode: 'notification',
      });
      expect(replace).toHaveBeenCalledWith(`/routine/${newRoutine.id}`);
    });

    it('creates the routine with manual notification mode when permission is denied', async () => {
      const replace = jest.fn();
      const addRoutine = jest.fn().mockReturnValue(newRoutine);
      mockUseNotificationPermission.mockReturnValue(false);
      mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn(), replace } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addRoutine });
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.press(screen.getByRole('button', { name: 'Save routine' }));

      expect(addRoutine).toHaveBeenCalledWith({
        name: 'Evening Routine',
        time: '08:00',
        frequency: [0, 1, 2, 3, 4, 5, 6],
        notificationMode: 'manual',
      });
    });
  });

  describe('discard action', () => {
    it('renders an accessible discard action that navigates back without persisting', async () => {
      const back = jest.fn();
      const addRoutine = jest.fn().mockReturnValue(newRoutine);
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addRoutine });
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.press(screen.getByRole('button', { name: 'Discard' }));

      expect(addRoutine).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('does not render a delete routine action', async () => {
      await renderScreen();

      expect(screen.queryByText('Delete routine')).toBeNull();
    });
  });

  describe('unsaved changes warning', () => {
    async function pressHardwareBack() {
      const addEventListener = BackHandler.addEventListener as jest.Mock;
      const [, handler] = addEventListener.mock.calls[addEventListener.mock.calls.length - 1];
      let result: boolean | null | undefined;
      await act(async () => {
        result = handler();
      });
      return result;
    }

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

    it('keeps the user on the screen and preserves the draft when Cancel is pressed', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Cancel'));

      expect(back).not.toHaveBeenCalled();
      expect(screen.getByText('Evening Routine')).toBeOnTheScreen();
    });

    it('discards without persisting and navigates back when Discard is pressed', async () => {
      const back = jest.fn();
      const addRoutine = jest.fn().mockReturnValue(newRoutine);
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addRoutine });
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      const dialogDiscardButtons = screen.getAllByText('Discard');
      fireEvent.press(dialogDiscardButtons[dialogDiscardButtons.length - 1]);

      expect(addRoutine).not.toHaveBeenCalled();
      expect(back).toHaveBeenCalled();
    });

    it('disables Save in the dialog while the name is empty', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');

      const dialogSaveButtons = screen.getAllByText('Save');
      expect(dialogSaveButtons[dialogSaveButtons.length - 1]).toBeDisabled();
    });

    it('closes the time sheet instead of showing the dialog when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(await screen.findByLabelText('Edit notification time'));
      await screen.findByLabelText('Hour');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Hour')).toBeNull();
      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('closes the frequency sheet instead of showing the dialog when the hardware back button is pressed while it is open', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(await screen.findByLabelText('Edit notification frequency'));
      await screen.findByLabelText('Monday');
      const handled = await pressHardwareBack();

      expect(screen.queryByLabelText('Monday')).toBeNull();
      expect(screen.queryByText('Discard changes?')).toBeNull();
      expect(back).not.toHaveBeenCalled();
      expect(handled).toBe(true);
    });

    it('creates the routine and navigates to the home screen when Save is pressed in the dialog', async () => {
      const back = jest.fn();
      const replace = jest.fn();
      const addRoutine = jest.fn().mockReturnValue(newRoutine);
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace } as unknown as ReturnType<typeof useRouter>);
      mockRoutines({ addRoutine });
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.press(screen.getByLabelText('Back'));
      await screen.findByText('Discard changes?');
      fireEvent.press(screen.getByText('Save'));

      expect(addRoutine).toHaveBeenCalledWith({
        name: 'Evening Routine',
        time: '08:00',
        frequency: [0, 1, 2, 3, 4, 5, 6],
        notificationMode: 'notification',
      });
      expect(replace).toHaveBeenCalledWith('/');
    });
  });
});
