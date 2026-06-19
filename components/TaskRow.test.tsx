import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { TaskRow } from './TaskRow';
import type { Task } from '../types/routine';

const mockImpactAsync = Haptics.impactAsync as jest.Mock;

const wakeUpTask: Task = { id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' };

function renderWithPaper(task: Task, props: Partial<ComponentProps<typeof TaskRow>> = {}) {
  return render(
    <PaperProvider>
      <TaskRow task={task} {...props} />
    </PaperProvider>,
  );
}

describe('TaskRow', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the task name and duration', async () => {
    await renderWithPaper(wakeUpTask);

    expect(screen.getByText('Wake up')).toBeOnTheScreen();
    expect(screen.getByText('5 min')).toBeOnTheScreen();
  });

  it('shows "(Untitled task)" when the task name is blank', async () => {
    await renderWithPaper({ ...wakeUpTask, name: '' });

    expect(screen.getByText('(Untitled task)')).toBeOnTheScreen();
  });

  it('shows "(Untitled task)" in the reorder, edit, and delete accessibility labels when the task name is blank', async () => {
    await renderWithPaper({ ...wakeUpTask, name: '' });

    expect(screen.getByLabelText('Reorder (Untitled task)')).toBeOnTheScreen();
    expect(screen.getByLabelText('Edit (Untitled task)')).toBeOnTheScreen();
    expect(screen.getByLabelText('Delete (Untitled task)')).toBeOnTheScreen();
  });

  it('has an accessible reorder control', async () => {
    await renderWithPaper(wakeUpTask);

    expect(screen.getByLabelText('Reorder Wake up')).toBeOnTheScreen();
  });

  it('renders the task icon', async () => {
    await renderWithPaper(wakeUpTask);

    expect(screen.getByTestId('task-icon')).toBeOnTheScreen();
  });

  it('renders nothing when the icon id is not recognized', async () => {
    await renderWithPaper({ ...wakeUpTask, icon: 'not-a-real-icon' });

    expect(screen.queryByTestId('task-icon')).toBeNull();
  });

  describe('reordering', () => {
    it('calls onDrag as soon as the grab handle is pressed', async () => {
      const onDrag = jest.fn();
      await renderWithPaper(wakeUpTask, { onDrag });

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'pressIn');

      expect(onDrag).toHaveBeenCalled();
    });

    it('triggers a haptic tick as soon as the grab handle is pressed', async () => {
      await renderWithPaper(wakeUpTask, { onDrag: jest.fn() });

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'pressIn');

      expect(mockImpactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Medium);
    });

    it('exposes Move up and Move down accessibility actions', async () => {
      await renderWithPaper(wakeUpTask, { onMoveUp: jest.fn(), onMoveDown: jest.fn() });

      const handle = screen.getByLabelText('Reorder Wake up');

      expect(handle.props.accessibilityActions).toEqual(
        expect.arrayContaining([
          { name: 'moveUp', label: 'Move up' },
          { name: 'moveDown', label: 'Move down' },
        ]),
      );
    });

    it('calls onMoveUp when the Move up accessibility action is triggered', async () => {
      const onMoveUp = jest.fn();
      await renderWithPaper(wakeUpTask, { onMoveUp, onMoveDown: jest.fn() });

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveUp' },
      });

      expect(onMoveUp).toHaveBeenCalled();
    });

    it('calls onMoveDown when the Move down accessibility action is triggered', async () => {
      const onMoveDown = jest.fn();
      await renderWithPaper(wakeUpTask, { onMoveUp: jest.fn(), onMoveDown });

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'accessibilityAction', {
        nativeEvent: { actionName: 'moveDown' },
      });

      expect(onMoveDown).toHaveBeenCalled();
    });

    it('omits the Move up action for the first task', async () => {
      await renderWithPaper(wakeUpTask, { isFirst: true, onMoveDown: jest.fn() });

      const handle = screen.getByLabelText('Reorder Wake up');

      expect(handle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveUp' })]),
      );
    });

    it('omits the Move down action for the last task', async () => {
      await renderWithPaper(wakeUpTask, { isLast: true, onMoveUp: jest.fn() });

      const handle = screen.getByLabelText('Reorder Wake up');

      expect(handle.props.accessibilityActions ?? []).not.toEqual(
        expect.arrayContaining([expect.objectContaining({ name: 'moveDown' })]),
      );
    });
  });

  describe('editing', () => {
    it('has an accessible edit control', async () => {
      await renderWithPaper(wakeUpTask);

      expect(screen.getByLabelText('Edit Wake up')).toBeOnTheScreen();
    });

    it('calls onEdit when the edit control is pressed', async () => {
      const onEdit = jest.fn();
      await renderWithPaper(wakeUpTask, { onEdit });

      fireEvent.press(screen.getByLabelText('Edit Wake up'));

      expect(onEdit).toHaveBeenCalled();
    });

    it('omits the edit control when editable is false', async () => {
      await renderWithPaper(wakeUpTask, { editable: false });

      expect(screen.queryByLabelText('Edit Wake up')).toBeNull();
    });

    it('does not call onEdit when the reorder handle is pressed', async () => {
      const onEdit = jest.fn();
      await renderWithPaper(wakeUpTask, { onEdit, onDrag: jest.fn() });

      fireEvent(screen.getByLabelText('Reorder Wake up'), 'pressIn');

      expect(onEdit).not.toHaveBeenCalled();
    });
  });

  describe('rounded corners', () => {
    it('rounds the top corners for the first task', async () => {
      await renderWithPaper(wakeUpTask, { isFirst: true });

      const style = StyleSheet.flatten(screen.getByTestId('task-row').props.style);

      expect(style.borderTopLeftRadius).toBe(28);
      expect(style.borderTopRightRadius).toBe(28);
      expect(style.borderBottomLeftRadius).toBeUndefined();
      expect(style.borderBottomRightRadius).toBeUndefined();
    });

    it('rounds the bottom corners for the last task', async () => {
      await renderWithPaper(wakeUpTask, { isLast: true });

      const style = StyleSheet.flatten(screen.getByTestId('task-row').props.style);

      expect(style.borderBottomLeftRadius).toBe(28);
      expect(style.borderBottomRightRadius).toBe(28);
      expect(style.borderTopLeftRadius).toBeUndefined();
      expect(style.borderTopRightRadius).toBeUndefined();
    });

    it('does not round any corners for a middle task', async () => {
      await renderWithPaper(wakeUpTask);

      const style = StyleSheet.flatten(screen.getByTestId('task-row').props.style);

      expect(style.borderTopLeftRadius).toBeUndefined();
      expect(style.borderTopRightRadius).toBeUndefined();
      expect(style.borderBottomLeftRadius).toBeUndefined();
      expect(style.borderBottomRightRadius).toBeUndefined();
    });

    it('rounds all corners when a single task is both first and last', async () => {
      await renderWithPaper(wakeUpTask, { isFirst: true, isLast: true });

      const style = StyleSheet.flatten(screen.getByTestId('task-row').props.style);

      expect(style.borderTopLeftRadius).toBe(28);
      expect(style.borderTopRightRadius).toBe(28);
      expect(style.borderBottomLeftRadius).toBe(28);
      expect(style.borderBottomRightRadius).toBe(28);
    });
  });

  describe('read-only mode', () => {
    it('makes the reorder control inaccessible when editable is false', async () => {
      await renderWithPaper(wakeUpTask, { editable: false });

      expect(screen.queryByLabelText('Reorder Wake up')).toBeNull();
    });

    it('omits the reorder control entirely when editable is false, rather than reserving its space', async () => {
      await renderWithPaper(wakeUpTask, { editable: false });

      expect(screen.queryByTestId('icon-button', { includeHiddenElements: true })).toBeNull();
    });
  });

  describe('deleting', () => {
    it('has an accessible delete control', async () => {
      await renderWithPaper(wakeUpTask);

      expect(screen.getByLabelText('Delete Wake up')).toBeOnTheScreen();
    });

    it('calls onDelete when the delete control is pressed', async () => {
      const onDelete = jest.fn();
      await renderWithPaper(wakeUpTask, { onDelete });

      fireEvent.press(screen.getByLabelText('Delete Wake up'));

      expect(onDelete).toHaveBeenCalled();
    });

    it('omits the delete control when editable is false', async () => {
      await renderWithPaper(wakeUpTask, { editable: false });

      expect(screen.queryByLabelText('Delete Wake up')).toBeNull();
    });
  });

  describe('divider', () => {
    it('renders a divider below the task when it is not the last', async () => {
      await renderWithPaper(wakeUpTask, { isLast: false });

      expect(screen.getByTestId('task-divider')).toBeOnTheScreen();
    });

    it('does not render a divider below the last task', async () => {
      await renderWithPaper(wakeUpTask, { isLast: true });

      expect(screen.queryByTestId('task-divider')).toBeNull();
    });
  });
});
