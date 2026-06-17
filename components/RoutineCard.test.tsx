import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { PaperProvider } from 'react-native-paper';

import { RoutineCard } from './RoutineCard';
import type { Routine } from '../types/routine';

const mockImpactAsync = Haptics.impactAsync as jest.Mock;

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

const oneTaskRoutine: Routine = {
  id: 'wind-down',
  name: 'Wind Down',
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

const longRoutine: Routine = {
  id: 'long',
  name: 'Long Routine',
  time: '08:00',
  frequency: [0, 1, 2, 3, 4, 5, 6],
  notificationMode: 'notification',
  tasks: [
    { id: 'task-1', name: 'Task 1', durationSeconds: 1800, icon: 'book' },
    { id: 'task-2', name: 'Task 2', durationSeconds: 1920, icon: 'book' },
  ],
};

function renderWithPaper(routine: Routine, props: Partial<ComponentProps<typeof RoutineCard>> = {}) {
  return render(
    <PaperProvider>
      <RoutineCard routine={routine} {...props} />
    </PaperProvider>,
  );
}

describe('RoutineCard', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the routine name', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByText('Morning Routine')).toBeOnTheScreen();
  });

  it('renders the formatted time and recurrence label', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByText('7:00 AM · Every day')).toBeOnTheScreen();
  });

  it('shows "Manual" instead of time and frequency for a manual-mode routine', async () => {
    const manualRoutine: Routine = { ...morningRoutine, notificationMode: 'manual' };
    await renderWithPaper(manualRoutine);

    expect(screen.getByText('Manual only')).toBeOnTheScreen();
    expect(screen.queryByText('7:00 AM · Every day')).not.toBeOnTheScreen();
  });

  it('renders the task count and total duration', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByText('2 tasks · 15 min')).toBeOnTheScreen();
  });

  it('uses singular "task" for a single-task routine', async () => {
    await renderWithPaper(oneTaskRoutine);

    expect(screen.getByText('1 task · 20 min')).toBeOnTheScreen();
  });

  it('formats a total duration over an hour as hours and minutes', async () => {
    await renderWithPaper(longRoutine);

    expect(screen.getByText('2 tasks · 1 hr 2 min')).toBeOnTheScreen();
  });

  it('renders "No tasks" without a duration for a routine with no tasks', async () => {
    await renderWithPaper(emptyRoutine);

    expect(screen.getByText('No tasks')).toBeOnTheScreen();
  });

  it('has an accessible reorder control', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByLabelText('Reorder Morning Routine')).toBeOnTheScreen();
  });

  it('has an accessible start control', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByLabelText('Start Morning Routine')).toBeOnTheScreen();
  });

  it('has an accessible edit control', async () => {
    await renderWithPaper(morningRoutine);

    expect(screen.getByLabelText('Edit Morning Routine')).toBeOnTheScreen();
  });

  it('calls onPress when the card is tapped', async () => {
    const onPress = jest.fn();
    await renderWithPaper(morningRoutine, { onPress });

    fireEvent.press(screen.getByLabelText('Edit Morning Routine'));

    expect(onPress).toHaveBeenCalled();
  });

  it('calls onPlay when the play button is pressed', async () => {
    const onPlay = jest.fn();
    await renderWithPaper(morningRoutine, { onPlay });

    fireEvent.press(screen.getByLabelText('Start Morning Routine'));

    expect(onPlay).toHaveBeenCalled();
  });

  it('renders the play button for a routine with no tasks', async () => {
    await renderWithPaper(emptyRoutine);

    expect(screen.getByLabelText('Start Empty Routine')).toBeOnTheScreen();
  });

  it('calls onPlayDisabled when the play button is tapped on a routine with no tasks', async () => {
    const onPlayDisabled = jest.fn();
    await renderWithPaper(emptyRoutine, { onPlayDisabled });

    fireEvent.press(screen.getByLabelText('Start Empty Routine'));

    expect(onPlayDisabled).toHaveBeenCalled();
  });

  it('does not call onPlay when the play button is tapped on a routine with no tasks', async () => {
    const onPlay = jest.fn();
    await renderWithPaper(emptyRoutine, { onPlay });

    fireEvent.press(screen.getByLabelText('Start Empty Routine'));

    expect(onPlay).not.toHaveBeenCalled();
  });

  describe('reordering', () => {
    it('calls onDrag as soon as the grab handle is pressed', async () => {
      const onDrag = jest.fn();
      await renderWithPaper(morningRoutine, { onDrag });

      fireEvent(screen.getByLabelText('Reorder Morning Routine'), 'pressIn');

      expect(onDrag).toHaveBeenCalled();
    });

    it('triggers a haptic tick as soon as the grab handle is pressed', async () => {
      await renderWithPaper(morningRoutine, { onDrag: jest.fn() });

      fireEvent(screen.getByLabelText('Reorder Morning Routine'), 'pressIn');

      expect(mockImpactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Medium);
    });

    it('exposes Move up and Move down accessibility actions', async () => {
      await renderWithPaper(morningRoutine, { onMoveUp: jest.fn(), onMoveDown: jest.fn() });

      const handle = screen.getByLabelText('Reorder Morning Routine');

      expect(handle.props.accessibilityActions).toEqual(
        expect.arrayContaining([
          { name: 'moveUp', label: 'Move up' },
          { name: 'moveDown', label: 'Move down' },
        ]),
      );
    });

    it('calls onMoveUp when the Move up accessibility action is triggered', async () => {
      const onMoveUp = jest.fn();
      await renderWithPaper(morningRoutine, {
        onDrag: jest.fn(),
        onMoveUp,
        onMoveDown: jest.fn(),
      });

      fireEvent(screen.getByLabelText('Reorder Morning Routine'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveUp' },
      });

      expect(onMoveUp).toHaveBeenCalled();
    });

    it('calls onMoveDown when the Move down accessibility action is triggered', async () => {
      const onMoveDown = jest.fn();
      await renderWithPaper(morningRoutine, {
        onDrag: jest.fn(),
        onMoveUp: jest.fn(),
        onMoveDown,
      });

      fireEvent(screen.getByLabelText('Reorder Morning Routine'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveDown' },
      });

      expect(onMoveDown).toHaveBeenCalled();
    });

    it('omits the Move up action for the first routine', async () => {
      await renderWithPaper(morningRoutine, { isFirst: true, onMoveDown: jest.fn() });

      const handle = screen.getByLabelText('Reorder Morning Routine');

      expect(handle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveUp' })]),
      );
    });

    it('omits the Move down action for the last routine', async () => {
      await renderWithPaper(morningRoutine, { isLast: true, onMoveUp: jest.fn() });

      const handle = screen.getByLabelText('Reorder Morning Routine');

      expect(handle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveDown' })]),
      );
    });
  });
});
