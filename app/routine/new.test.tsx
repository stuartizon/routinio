import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../contexts/RoutinesContext';
import type { Routine } from '../../types/routine';
import NewRoutine from './new';

jest.mock('../../contexts/RoutinesContext');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

const newRoutine: Routine = {
  id: 'new-routine',
  name: 'Evening Routine',
  time: '08:00',
  recurrenceLabel: 'Every day',
  tasks: [],
};

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [],
    isLoading: false,
    moveRoutine: jest.fn(),
    moveTask: jest.fn(),
    renameRoutine: jest.fn(),
    addRoutine: jest.fn().mockReturnValue(newRoutine),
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
      <NewRoutine />
    </PaperProvider>,
  );
}

describe('NewRoutine', () => {
  beforeEach(() => {
    jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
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

      expect(screen.getByPlaceholderText('e.g. Morning Routine')).toBeOnTheScreen();
    });

    it('shows the default alarm time and recurrence', async () => {
      await renderScreen();

      expect(screen.getByText('8:00 AM · Every day')).toBeOnTheScreen();
    });

    it('disables the save action while the name is empty', async () => {
      await renderScreen();

      expect(screen.getByRole('button', { name: 'Save Routine' })).toBeDisabled();
    });
  });

  describe('entering a name', () => {
    it('enables the save action once a name is typed, without requiring the field to be committed', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());

      expect(screen.getByRole('button', { name: 'Save Routine' })).toBeEnabled();
    });

    it('shows a validation error once the name field is cleared after being typed in', async () => {
      await renderScreen();

      const input = screen.getByLabelText('Routine name');
      fireEvent.changeText(input, 'Evening Routine');
      await waitFor(() => expect(screen.getByDisplayValue('Evening Routine')).toBeOnTheScreen());
      fireEvent.changeText(input, '');

      await waitFor(() => expect(screen.getByText("Routine name can't be empty")).toBeOnTheScreen());
      expect(screen.getByRole('button', { name: 'Save Routine' })).toBeDisabled();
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
      fireEvent.press(screen.getByRole('button', { name: 'Save Routine' }));

      expect(addRoutine).toHaveBeenCalledWith({
        name: 'Evening Routine',
        time: '08:00',
        recurrenceLabel: 'Every day',
      });
      expect(replace).toHaveBeenCalledWith(`/routine/${newRoutine.id}`);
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

  describe('navigating back', () => {
    it('navigates back when the back action is pressed', async () => {
      const back = jest.fn();
      mockUseRouter.mockReturnValue({ back, push: jest.fn(), replace: jest.fn() } as unknown as ReturnType<typeof useRouter>);
      await renderScreen();

      fireEvent.press(screen.getByLabelText('Back'));

      expect(back).toHaveBeenCalled();
    });
  });
});
