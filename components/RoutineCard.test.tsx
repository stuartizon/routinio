import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { RoutineCard } from './RoutineCard';
import type { Routine } from '../types/routine';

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

const oneTaskRoutine: Routine = {
  id: 'wind-down',
  name: 'Wind Down',
  time: '21:30',
  recurrenceLabel: 'Every day',
  tasks: [{ id: 'read', name: 'Read', durationMinutes: 20 }],
};

function renderWithPaper(routine: Routine) {
  return render(
    <PaperProvider>
      <RoutineCard routine={routine} />
    </PaperProvider>,
  );
}

describe('RoutineCard', () => {
  it('renders the routine name', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByText('Morning Routine')).toBeOnTheScreen();
  });

  it('renders the formatted time and recurrence label', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByText('7:00 AM · Every day')).toBeOnTheScreen();
  });

  it('renders the task count and total duration', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByText('2 tasks · 15 min')).toBeOnTheScreen();
  });

  it('uses singular "task" for a single-task routine', async () => {
    await renderWithPaper(oneTaskRoutine);

    expect(screen.getByText('1 task · 20 min')).toBeOnTheScreen();
  });

  it('has an accessible reorder control', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByLabelText('Reorder Morning Routine')).toBeOnTheScreen();
  });

  it('has an accessible start control', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByLabelText('Start Morning Routine')).toBeOnTheScreen();
  });
});
