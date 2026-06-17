import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider, Text } from 'react-native-paper';

import { AccentChip } from './AccentChip';

function renderChip(props: Partial<React.ComponentProps<typeof AccentChip>> = {}) {
  return render(
    <PaperProvider>
      <AccentChip accessibilityLabel="Test chip" {...props}>
        <Text>Chip content</Text>
      </AccentChip>
    </PaperProvider>,
  );
}

describe('AccentChip', () => {
  it('renders its children', async () => {
    await renderChip();

    expect(screen.getByText('Chip content')).toBeOnTheScreen();
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await renderChip({ onPress });

    fireEvent.press(screen.getByLabelText('Test chip'));

    expect(onPress).toHaveBeenCalled();
  });

  it('does not set accessibilityState when selected is not provided', async () => {
    await renderChip();

    expect(screen.getByLabelText('Test chip')).toHaveProp('accessibilityState', undefined);
  });

  it('marks accessibilityState as selected when selected is true', async () => {
    await renderChip({ selected: true });

    expect(screen.getByLabelText('Test chip')).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
  });

  it('marks accessibilityState as not selected when selected is false', async () => {
    await renderChip({ selected: false });

    expect(screen.getByLabelText('Test chip')).toHaveProp('accessibilityState', expect.objectContaining({ selected: false }));
  });
});
