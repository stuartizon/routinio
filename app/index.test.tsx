import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

import { useRoutinesContext } from '../contexts/RoutinesContext';
import { useNotificationPermission } from '../hooks/useNotificationPermission';
import type { Routine } from '../types/routine';
import Home from './index';

jest.mock('../contexts/RoutinesContext');
jest.mock('../hooks/useNotificationPermission');
jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

const mockUseNotificationPermission = useNotificationPermission as jest.MockedFunction<
  typeof useNotificationPermission
>;

const mockUseRoutines = useRoutinesContext as jest.MockedFunction<typeof useRoutinesContext>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;

const morningRoutine: Routine = {
  id: 'morning',
  name: 'Morning Routine',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [{ id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' }],
};

const eveningRoutine: Routine = {
  id: 'evening',
  name: 'Evening Routine',
  time: '21:30',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [{ id: 'read', name: 'Read', durationSeconds: 1200, icon: 'book' }],
};

const emptyRoutine: Routine = {
  id: 'empty',
  name: 'Empty Routine',
  time: '06:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [],
};

function mockRoutines(overrides: Partial<ReturnType<typeof useRoutinesContext>> = {}) {
  mockUseRoutines.mockReturnValue({
    routines: [],
    isLoading: false,
    moveRoutine: jest.fn(),
    addRoutine: jest.fn(),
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

describe('Home', () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ push: jest.fn() } as unknown as ReturnType<typeof useRouter>);
    mockUseNotificationPermission.mockReturnValue(true);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders the "My Routines" header', async () => {
    mockRoutines();

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByText('My Routines')).toBeOnTheScreen();
  });

  it('renders a card for each routine', async () => {
    mockRoutines({ routines: [morningRoutine, eveningRoutine] });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByText('Morning Routine')).toBeOnTheScreen();
    expect(screen.getByText('Evening Routine')).toBeOnTheScreen();
  });

  it('shows an empty state when there are no routines', async () => {
    mockRoutines();

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByText('No routines yet')).toBeOnTheScreen();
  });

  it('does not show the empty state while routines are loading', async () => {
    mockRoutines({ isLoading: true });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.queryByText('No routines yet')).not.toBeOnTheScreen();
  });

  it('renders an add routine button', async () => {
    mockRoutines();

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByLabelText('Add routine')).toBeOnTheScreen();
  });

  it('loads sample data when the dev-only button is pressed', async () => {
    const loadSampleData = jest.fn();
    mockRoutines({ loadSampleData });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('Load sample data'));

    expect(loadSampleData).toHaveBeenCalled();
  });

  it('calls moveRoutine when a routine is moved down via the accessibility action', async () => {
    const moveRoutine = jest.fn();
    mockRoutines({ routines: [morningRoutine, eveningRoutine], moveRoutine });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent(screen.getByLabelText('Reorder Morning Routine'), 'accessibilityAction', {
      nativeEvent: { actionName: 'moveDown' },
    });

    expect(moveRoutine).toHaveBeenCalledWith(0, 1);
  });

  it('navigates to the routine detail screen when a routine card is tapped', async () => {
    const push = jest.fn();
    mockUseRouter.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    mockRoutines({ routines: [morningRoutine, eveningRoutine] });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('Edit Morning Routine'));

    expect(push).toHaveBeenCalledWith('/routine/morning');
  });

  it('navigates to the new routine screen when the add routine button is pressed', async () => {
    const push = jest.fn();
    mockUseRouter.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    mockRoutines();

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('Add routine'));

    expect(push).toHaveBeenCalledWith('/routine/new');
  });

  it('navigates to the about screen when the about action is pressed', async () => {
    const push = jest.fn();
    mockUseRouter.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    mockRoutines();

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('About'));

    expect(push).toHaveBeenCalledWith('/about');
  });

  it('calls moveRoutine when a routine is moved up via the accessibility action', async () => {
    const moveRoutine = jest.fn();
    mockRoutines({ routines: [morningRoutine, eveningRoutine], moveRoutine });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent(screen.getByLabelText('Reorder Evening Routine'), 'accessibilityAction', {
      nativeEvent: { actionName: 'moveUp' },
    });

    expect(moveRoutine).toHaveBeenCalledWith(1, 0);
  });

  it('shows a notifications-disabled banner when permission is denied', async () => {
    mockUseNotificationPermission.mockReturnValue(false);
    mockRoutines({ routines: [morningRoutine] });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.getByText(/notifications are disabled/i)).toBeOnTheScreen();
  });

  it('does not show the banner when permission is granted', async () => {
    mockUseNotificationPermission.mockReturnValue(true);
    mockRoutines({ routines: [morningRoutine] });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.queryByText(/notifications are disabled/i)).not.toBeOnTheScreen();
  });

  it('does not show the banner while the permission check is pending', async () => {
    mockUseNotificationPermission.mockReturnValue(null);
    mockRoutines({ routines: [morningRoutine] });

    await render(<PaperProvider><Home /></PaperProvider>);

    expect(screen.queryByText(/notifications are disabled/i)).not.toBeOnTheScreen();
  });

  it('shows a snackbar prompt when play is tapped on a routine with no tasks', async () => {
    mockRoutines({ routines: [emptyRoutine] });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('Start Empty Routine'));

    await waitFor(() => expect(screen.getByText(/add tasks to this routine/i)).toBeOnTheScreen());
  });

  it('does not navigate to the run screen when play is tapped on a routine with no tasks', async () => {
    const push = jest.fn();
    mockUseRouter.mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
    mockRoutines({ routines: [emptyRoutine] });

    await render(<PaperProvider><Home /></PaperProvider>);

    fireEvent.press(screen.getByLabelText('Start Empty Routine'));

    expect(push).not.toHaveBeenCalledWith('/routine/empty/run');
  });
});
