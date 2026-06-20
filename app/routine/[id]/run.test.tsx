import { fireEvent, render, screen } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BackHandler } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../../../contexts/RoutinesContext';
import type { Routine } from '../../../types/routine';
import RunRoutine from './run';

jest.mock('../../../contexts/RoutinesContext');
jest.mock('../../../hooks/useAppColorScheme', () => ({ useAppColorScheme: () => 'light' }));
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseLocalSearchParams = useLocalSearchParams as jest.MockedFunction<typeof useLocalSearchParams>;

const blankNameRoutine: Routine = {
  id: 'blank',
  name: '   ',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'manual',
  tasks: [{ id: 'wake', name: 'Wake up', durationSeconds: 60, icon: 'alarm-clock' }],
};

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [blankNameRoutine],
    isLoading: false,
    moveRoutine: jest.fn(),
    beginNewRoutineDraft: jest.fn(),
    deleteRoutine: jest.fn(),
    resetNotificationModesToManual: jest.fn(),
    loadSampleData: jest.fn(),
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
    ...overrides,
  });
}

function renderScreen() {
  return render(
    <PaperProvider>
      <RunRoutine />
    </PaperProvider>,
  );
}

describe('RunRoutine', () => {
  beforeEach(() => {
    jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove: jest.fn() });
    mockUseLocalSearchParams.mockReturnValue({ id: 'blank' });
    mockUseRouter.mockReturnValue({ back: jest.fn(), push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockRoutines();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('shows "(Untitled routine)" in the complete screen\'s title when the routine name is blank', async () => {
    await renderScreen();

    fireEvent.press(screen.getByLabelText('Mark task complete'));

    expect(await screen.findByText('(Untitled routine)')).toBeOnTheScreen();
  });
});
