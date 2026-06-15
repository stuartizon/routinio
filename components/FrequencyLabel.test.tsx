import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';

import { FrequencyLabel } from './FrequencyLabel';

function renderWithPaper(frequency: number[]) {
  return render(
    <PaperProvider>
      <FrequencyLabel frequency={frequency} />
    </PaperProvider>,
  );
}

describe('FrequencyLabel', () => {
  it('shows "Every day" for all seven days', async () => {
    await renderWithPaper([0, 1, 2, 3, 4, 5, 6]);

    expect(screen.getByText('Every day')).toBeOnTheScreen();
  });

  it('shows "Weekdays" for Monday through Friday', async () => {
    await renderWithPaper([1, 2, 3, 4, 5]);

    expect(screen.getByText('Weekdays')).toBeOnTheScreen();
  });

  it('shows "Weekends" for Saturday and Sunday', async () => {
    await renderWithPaper([0, 6]);

    expect(screen.getByText('Weekends')).toBeOnTheScreen();
  });

  it('shows the plural day name for a single day', async () => {
    await renderWithPaper([1]);

    expect(screen.getByText('Mondays')).toBeOnTheScreen();
  });

  describe('arbitrary multi-day combinations', () => {
    it('renders an SMTWTFS strip with the selected days highlighted', async () => {
      await renderWithPaper([1, 3]); // Monday and Wednesday

      const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      letters.forEach((letter, day) => {
        expect(screen.getByTestId(`frequency-day-${day}`)).toHaveTextContent(letter);
      });

      function colorOf(day: number): unknown {
        return StyleSheet.flatten(screen.getByTestId(`frequency-day-${day}`).props.style).color;
      }

      // Selected days (Monday=1, Wednesday=3) use the default text color.
      expect(colorOf(1)).not.toBe(MD3LightTheme.colors.outlineVariant);
      expect(colorOf(3)).not.toBe(MD3LightTheme.colors.outlineVariant);

      // Unselected days are dimmed with the outline-variant color.
      expect(colorOf(0)).toBe(MD3LightTheme.colors.outlineVariant);
      expect(colorOf(2)).toBe(MD3LightTheme.colors.outlineVariant);
    });

    it('sets an accessibility label with the full natural-language description', async () => {
      await renderWithPaper([2, 4]); // Tuesday and Thursday

      expect(screen.getByLabelText('every Tuesday and Thursday')).toBeOnTheScreen();
    });
  });
});
