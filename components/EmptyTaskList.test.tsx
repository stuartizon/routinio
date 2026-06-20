import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { EmptyTaskList } from './EmptyTaskList';

const hint = "Add a task once you've created the routine.";

describe('EmptyTaskList', () => {
  it('renders the empty state title', async () => {
    await render(<PaperProvider><EmptyTaskList hint={hint} /></PaperProvider>);

    expect(screen.getByText('No tasks yet')).toBeOnTheScreen();
  });

  it('renders a custom title when provided', async () => {
    await render(<PaperProvider><EmptyTaskList title="No routines yet" hint={hint} /></PaperProvider>);

    expect(screen.queryByText('No tasks yet')).toBeNull();
    expect(screen.getByText('No routines yet')).toBeOnTheScreen();
  });

  it('renders the hint', async () => {
    await render(<PaperProvider><EmptyTaskList hint={hint} /></PaperProvider>);

    expect(screen.getByText(hint)).toBeOnTheScreen();
  });

  it('renders children below the hint', async () => {
    await render(
      <PaperProvider>
        <EmptyTaskList hint={hint}>
          <Text>Extra content</Text>
        </EmptyTaskList>
      </PaperProvider>,
    );

    expect(screen.getByText('Extra content')).toBeOnTheScreen();
  });
});
