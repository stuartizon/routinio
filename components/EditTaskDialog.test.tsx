import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { EditTaskDialog } from './EditTaskDialog';
import type { Task } from '../types/routine';

const wakeUpTask: Task = { id: 'wake', name: 'Wake up', durationMinutes: 5 };

function renderDialog(props: Partial<ComponentProps<typeof EditTaskDialog>> = {}) {
  return render(
    <PaperProvider>
      <EditTaskDialog
        visible
        task={wakeUpTask}
        onDismiss={jest.fn()}
        onSave={jest.fn()}
        {...props}
      />
    </PaperProvider>,
  );
}

describe('EditTaskDialog', () => {
  it('renders nothing when not visible', async () => {
    await renderDialog({ visible: false });

    expect(screen.queryByLabelText('Task name')).toBeNull();
  });

  it('shows an editable field pre-filled with the task name', async () => {
    await renderDialog();

    expect(screen.getByDisplayValue('Wake up')).toBeOnTheScreen();
  });

  it('shows the current duration', async () => {
    await renderDialog();

    expect(screen.getByText('5 min')).toBeOnTheScreen();
  });

  describe('duration stepper', () => {
    it('decreases the duration by 30 seconds when the minus button is pressed', async () => {
      await renderDialog({ task: { ...wakeUpTask, durationMinutes: 5 } });

      await fireEvent.press(screen.getByLabelText('Decrease duration'));

      expect(screen.getByText('4 min 30 sec')).toBeOnTheScreen();
    });

    it('increases the duration by 30 seconds when the plus button is pressed', async () => {
      await renderDialog({ task: { ...wakeUpTask, durationMinutes: 5 } });

      await fireEvent.press(screen.getByLabelText('Increase duration'));

      expect(screen.getByText('5 min 30 sec')).toBeOnTheScreen();
    });

    it('disables the minus button at the 30 second minimum', async () => {
      await renderDialog({ task: { ...wakeUpTask, durationMinutes: 0.5 } });

      expect(screen.getByLabelText('Decrease duration')).toBeDisabled();
    });
  });

  describe('saving', () => {
    it('calls onSave with the edited name and duration', async () => {
      const onSave = jest.fn();
      await renderDialog({ onSave });

      await fireEvent.changeText(screen.getByLabelText('Task name'), 'Wake up slowly');
      await fireEvent.press(screen.getByLabelText('Increase duration'));
      await fireEvent.press(screen.getByText('Save'));

      expect(onSave).toHaveBeenCalledWith({ name: 'Wake up slowly', durationMinutes: 5.5 });
    });

    it('trims whitespace from the name before saving', async () => {
      const onSave = jest.fn();
      await renderDialog({ onSave });

      await fireEvent.changeText(screen.getByLabelText('Task name'), '  Wake up  ');
      await fireEvent.press(screen.getByText('Save'));

      expect(onSave).toHaveBeenCalledWith({ name: 'Wake up', durationMinutes: 5 });
    });

    it('shows a validation error and does not save when the name is cleared', async () => {
      const onSave = jest.fn();
      await renderDialog({ onSave });

      await fireEvent.changeText(screen.getByLabelText('Task name'), '   ');
      await fireEvent.press(screen.getByText('Save'));

      expect(screen.getByText("Task name can't be empty")).toBeOnTheScreen();
      expect(onSave).not.toHaveBeenCalled();
    });
  });

  describe('cancelling', () => {
    it('calls onDismiss without saving when Cancel is pressed', async () => {
      const onDismiss = jest.fn();
      const onSave = jest.fn();
      await renderDialog({ onDismiss, onSave });

      await fireEvent.changeText(screen.getByLabelText('Task name'), 'Changed name');
      await fireEvent.press(screen.getByText('Cancel'));

      expect(onDismiss).toHaveBeenCalled();
      expect(onSave).not.toHaveBeenCalled();
    });
  });

  describe('resetting drafts', () => {
    it('shows the new task details when a different task is opened', async () => {
      const { rerender } = await renderDialog();

      await rerender(
        <PaperProvider>
          <EditTaskDialog
            visible
            task={{ id: 'stretch', name: 'Stretch', durationMinutes: 10 }}
            onDismiss={jest.fn()}
            onSave={jest.fn()}
          />
        </PaperProvider>,
      );

      expect(screen.getByDisplayValue('Stretch')).toBeOnTheScreen();
      expect(screen.getByText('10 min')).toBeOnTheScreen();
    });
  });
});
