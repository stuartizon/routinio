import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { PaperProvider } from 'react-native-paper';

import { FrequencyPicker } from './FrequencyPicker';

const mockSelectionAsync = Haptics.selectionAsync as jest.Mock;

function renderWithPaper(props: Partial<ComponentProps<typeof FrequencyPicker>> = {}) {
  return render(
    <PaperProvider>
      <FrequencyPicker frequency={[1, 2, 3, 4, 5]} onChange={jest.fn()} {...props} />
    </PaperProvider>,
  );
}

describe('FrequencyPicker', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders a toggle button for each day of the week, Sunday-first', async () => {
    await renderWithPaper();

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    for (const dayName of dayNames) {
      expect(screen.getByLabelText(dayName)).toBeOnTheScreen();
    }
  });

  it('shows the two-letter abbreviation for each day', async () => {
    await renderWithPaper();

    for (const abbreviation of ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']) {
      expect(screen.getByText(abbreviation)).toBeOnTheScreen();
    }
  });

  it('marks the selected days as checked and others as unchecked', async () => {
    await renderWithPaper({ frequency: [1, 2, 3, 4, 5] });

    expect(screen.getByLabelText('Sunday').props.accessibilityState).toMatchObject({ checked: false });
    expect(screen.getByLabelText('Monday').props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByLabelText('Saturday').props.accessibilityState).toMatchObject({ checked: false });
  });

  it('uses the checkbox accessibility role for each day', async () => {
    await renderWithPaper();

    expect(screen.getByLabelText('Monday').props.accessibilityRole).toBe('checkbox');
  });

  it('adds a day to the frequency when an unselected day is pressed', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ frequency: [1, 2, 3, 4, 5], onChange });

    fireEvent.press(screen.getByLabelText('Sunday'));

    expect(onChange).toHaveBeenCalledWith([0, 1, 2, 3, 4, 5]);
  });

  it('removes a day from the frequency when a selected day is pressed', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ frequency: [1, 2, 3, 4, 5], onChange });

    fireEvent.press(screen.getByLabelText('Monday'));

    expect(onChange).toHaveBeenCalledWith([2, 3, 4, 5]);
  });

  it('triggers a selection haptic when toggling a day', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ frequency: [1, 2, 3, 4, 5], onChange });

    fireEvent.press(screen.getByLabelText('Monday'));

    expect(mockSelectionAsync).toHaveBeenCalledTimes(1);
  });

  it('does not allow deselecting the last remaining day', async () => {
    const onChange = jest.fn();
    await renderWithPaper({ frequency: [3], onChange });

    fireEvent.press(screen.getByLabelText('Wednesday'));

    expect(onChange).not.toHaveBeenCalled();
    expect(mockSelectionAsync).not.toHaveBeenCalled();
  });
});
