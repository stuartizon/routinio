import { fireEvent, render, screen } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { useRoutines } from '../../hooks/useRoutines';
import type { Routine } from '../../types/routine';
import RoutineDetail from './[id]';

jest.mock('../../hooks/useRoutines');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

const mockUseRoutines = useRoutines as jest.MockedFunction<typeof useRoutines>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseLocalSearchParams = useLocalSearchParams as jest.MockedFunction<typeof useLocalSearchParams>;

const morningRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  recurrenceLabel: 'Every day',
  tasks: [
    { id: 'wake', name: 'Wake up', durationMinutes: 5 },
    { id: 'stretch', name: 'Stretch', durationMinutes: 10 },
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
    mockUseLocalSearchParams.mockReturnValue({ id: 'morning' });
    mockUseRouter.mockReturnValue({ back: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockUseRoutines.mockReturnValue({
      routines: [morningRoutine],
      isLoading: false,
      moveRoutine: jest.fn(),
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders the routine name', async () => {
    await renderScreen();

    expect(screen.getAllByText('Morning Routine').length).toBeGreaterThan(0);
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

  it('has a back button that navigates back', async () => {
    const back = jest.fn();
    mockUseRouter.mockReturnValue({ back } as unknown as ReturnType<typeof useRouter>);
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Back'));

    expect(back).toHaveBeenCalled();
  });

  it('does not crash if the routine is not found', async () => {
    mockUseRoutines.mockReturnValue({ routines: [], isLoading: false, moveRoutine: jest.fn() });

    await renderScreen();

    expect(screen.getByLabelText('Back')).toBeOnTheScreen();
  });
});
