import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Text, TouchableOpacity } from 'react-native';

import { RoutinesProvider, useRoutinesContext } from './RoutinesContext';
import { loadRoutines, saveRoutines } from '../storage/routines';
import type { Routine } from '../types/routine';

jest.mock('../storage/routines');

const mockLoadRoutines = loadRoutines as jest.MockedFunction<typeof loadRoutines>;
const mockSaveRoutines = saveRoutines as jest.MockedFunction<typeof saveRoutines>;

const routineA: Routine = {
  id: 'a',
  name: 'Routine A',
  time: '07:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [{ id: 'a-task', name: 'Task A', durationSeconds: 300, icon: 'book' }],
};

function NameDisplay() {
  const { routines } = useRoutinesContext();
  return <Text>{routines[0]?.name ?? ''}</Text>;
}

function EditDraftButtons() {
  const { beginRoutineDraft, renameDraftRoutine, saveRoutineDraft } = useRoutinesContext();
  return (
    <>
      <TouchableOpacity onPress={() => beginRoutineDraft('a')}>
        <Text>Begin edit</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => renameDraftRoutine('Renamed Routine')}>
        <Text>Rename</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => saveRoutineDraft()}>
        <Text>Save</Text>
      </TouchableOpacity>
    </>
  );
}

describe('RoutinesContext', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('shares routines state between consumers', async () => {
    mockLoadRoutines.mockResolvedValue([routineA]);

    await act(async () => {
      render(
        <RoutinesProvider>
          <NameDisplay />
          <EditDraftButtons />
        </RoutinesProvider>,
      );
    });

    await waitFor(() => expect(screen.getByText('Routine A')).toBeOnTheScreen());

    await fireEvent.press(screen.getByText('Begin edit'));
    await fireEvent.press(screen.getByText('Rename'));
    await fireEvent.press(screen.getByText('Save'));

    await waitFor(() => expect(screen.getByText('Renamed Routine')).toBeOnTheScreen());
    expect(mockSaveRoutines).toHaveBeenCalledWith([{ ...routineA, name: 'Renamed Routine' }]);
  });
});
