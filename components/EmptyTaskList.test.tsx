import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { EmptyTaskList } from './EmptyTaskList';

describe('EmptyTaskList', () => {
  it('renders the empty state title', async () => {
    await render(<PaperProvider><EmptyTaskList /></PaperProvider>);

    expect(screen.getByText('No tasks yet')).toBeOnTheScreen();
  });

  it('renders a custom title when provided', async () => {
    await render(<PaperProvider><EmptyTaskList title="No routines yet" /></PaperProvider>);

    expect(screen.queryByText('No tasks yet')).toBeNull();
    expect(screen.getByText('No routines yet')).toBeOnTheScreen();
  });

  it('renders the default hint by default', async () => {
    await render(<PaperProvider><EmptyTaskList /></PaperProvider>);

    expect(screen.getByText('Tap the + button to add a task to this routine.')).toBeOnTheScreen();
  });

  it('renders a custom hint when provided', async () => {
    await render(<PaperProvider><EmptyTaskList hint="Add a task once you've created the routine." /></PaperProvider>);

    expect(screen.queryByText('Tap the + button to add a task to this routine.')).toBeNull();
    expect(screen.getByText("Add a task once you've created the routine.")).toBeOnTheScreen();
  });

  it('renders children below the hint', async () => {
    await render(
      <PaperProvider>
        <EmptyTaskList>
          <Text>Extra content</Text>
        </EmptyTaskList>
      </PaperProvider>,
    );

    expect(screen.getByText('Extra content')).toBeOnTheScreen();
  });
});
