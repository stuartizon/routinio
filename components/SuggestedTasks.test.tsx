import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { SUGGESTED_TASKS } from '../constants/suggestedTasks';
import { SuggestedTasks } from './SuggestedTasks';

function renderList(onSelect = jest.fn()) {
  return render(
    <PaperProvider>
      <SuggestedTasks onSelect={onSelect} />
    </PaperProvider>,
  );
}

describe('SuggestedTasks', () => {
  it('labels the list as suggestions, not the routine\'s actual tasks', async () => {
    await renderList();

    expect(screen.getByText('Suggestions')).toBeOnTheScreen();
  });

  it('shows category headers and suggested task names', async () => {
    await renderList();

    expect(screen.getByText('Morning')).toBeOnTheScreen();
    expect(screen.getByText('Make bed')).toBeOnTheScreen();
  });

  it('shows the formatted duration as visible text next to the suggestion', async () => {
    await renderList();

    expect(screen.getByText('30 sec')).toBeOnTheScreen();
  });

  it('calls onSelect with the full suggested task when a row is pressed', async () => {
    const onSelect = jest.fn();
    await renderList(onSelect);

    await fireEvent.press(screen.getByLabelText('Make bed suggestion, 2 min'));

    expect(onSelect).toHaveBeenCalledWith(SUGGESTED_TASKS.find((task) => task.name === 'Make bed'));
  });

  it('gives every suggestion an accessible button label including its duration', async () => {
    await renderList();

    expect(screen.getByLabelText('Make bed suggestion, 2 min')).toBeOnTheScreen();
  });
});
