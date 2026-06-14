import { fireEvent, render, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../contexts/RoutinesContext';
import type { Routine } from '../types/routine';
import Home from './index';

jest.mock('../contexts/RoutinesContext');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

const morningRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  recurrenceLabel: 'Every day',
  tasks: [{ id: 'wake', name: 'Wake up', durationMinutes: 5, icon: 'alarm-clock' }],
};

const eveningRoutine: Routine = {
  id: 'evening',
  name: 'Evening Routine',
  time: '21:30',
  recurrenceLabel: 'Every day',
  tasks: [{ id: 'read', name: 'Read', durationMinutes: 20, icon: 'book' }],
};

describe('Home', () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders the "My Routines" header', async () => {
    mockUseRoutines.mockReturnValue({ routines: [], isLoading: false, moveRoutine: jest.fn(), moveTask: jest.fn(), renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn() });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByText('My Routines')).toBeOnTheScreen();
  });

  it('renders a card for each routine', async () => {
    mockUseRoutines.mockReturnValue({
      routines: [morningRoutine, eveningRoutine],
      isLoading: false,
      moveRoutine: jest.fn(),
      moveTask: jest.fn(),
      renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn(),
    });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByText('Morning Routine')).toBeOnTheScreen();
    expect(screen.getByText('Evening Routine')).toBeOnTheScreen();
  });

  it('shows an empty state when there are no routines', async () => {
    mockUseRoutines.mockReturnValue({ routines: [], isLoading: false, moveRoutine: jest.fn(), moveTask: jest.fn(), renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn() });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByText('No routines yet')).toBeOnTheScreen();
  });

  it('does not show the empty state while routines are loading', async () => {
    mockUseRoutines.mockReturnValue({ routines: [], isLoading: true, moveRoutine: jest.fn(), moveTask: jest.fn(), renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn() });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.queryByText('No routines yet')).not.toBeOnTheScreen();
  });

  it('renders an add routine button', async () => {
    mockUseRoutines.mockReturnValue({ routines: [], isLoading: false, moveRoutine: jest.fn(), moveTask: jest.fn(), renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn() });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByLabelText('Add routine')).toBeOnTheScreen();
  });

  it('loads sample data when the dev-only button is pressed', async () => {
    const loadSampleData = jest.fn();
    mockUseRoutines.mockReturnValue({
      routines: [],
      isLoading: false,
      moveRoutine: jest.fn(),
      moveTask: jest.fn(),
      renameRoutine: jest.fn(),
      updateTask: jest.fn(),
      loadSampleData,
    });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('Load sample data'));

    expect(loadSampleData).toHaveBeenCalled();
  });

  it('calls moveRoutine when a routine is moved down via the accessibility action', async () => {
    const moveRoutine = jest.fn();
    mockUseRoutines.mockReturnValue({
      routines: [morningRoutine, eveningRoutine],
      isLoading: false,
      moveRoutine,
      moveTask: jest.fn(),
      renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn(),
    });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent(screen.getByLabelText('Reorder Morning Routine'), 'accessibilityAction', {
      nativeEvent: { actionName: 'moveDown' },
    });

    expect(moveRoutine).toHaveBeenCalledWith(0, 1);
  });

  it('navigates to the routine detail screen when a routine card is tapped', async () => {
    const push = jest.fn();
    mockUseRouter.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    mockUseRoutines.mockReturnValue({
      routines: [morningRoutine, eveningRoutine],
      isLoading: false,
      moveRoutine: jest.fn(),
      moveTask: jest.fn(),
      renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn(),
    });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('Edit Morning Routine'));

    expect(push).toHaveBeenCalledWith('/routine/morning');
  });

  it('navigates to the about screen when the about action is pressed', async () => {
    const push = jest.fn();
    mockUseRouter.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    mockUseRoutines.mockReturnValue({ routines: [], isLoading: false, moveRoutine: jest.fn(), moveTask: jest.fn(), renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn() });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('About'));

    expect(push).toHaveBeenCalledWith('/about');
  });

  it('calls moveRoutine when a routine is moved up via the accessibility action', async () => {
    const moveRoutine = jest.fn();
    mockUseRoutines.mockReturnValue({
      routines: [morningRoutine, eveningRoutine],
      isLoading: false,
      moveRoutine,
      moveTask: jest.fn(),
      renameRoutine: jest.fn(), loadSampleData: jest.fn(), updateTask: jest.fn(),
    });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent(screen.getByLabelText('Reorder Evening Routine'), 'accessibilityAction', {
      nativeEvent: { actionName: 'moveUp' },
    });

    expect(moveRoutine).toHaveBeenCalledWith(1, 0);
  });
});
