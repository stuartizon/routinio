import { render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { ScheduleSummary } from './ScheduleSummary';

function renderSummary(props: Partial<React.ComponentProps<typeof ScheduleSummary>> = {}) {
  return render(
    <PaperProvider>
      <ScheduleSummary time="07:00" frequency={[0, 1, 2, 3, 4, 5, 6]} notificationMode="notification" {...props} />
    </PaperProvider>,
  );
}

describe('ScheduleSummary', () => {
  it('shows the formatted time when notifications are enabled', async () => {
    await renderSummary({ time: '07:00' });

    expect(screen.getByText('7:00 AM')).toBeOnTheScreen();
  });

  it('shows the frequency label when notifications are enabled', async () => {
    await renderSummary({ frequency: [0, 1, 2, 3, 4, 5, 6] });

    expect(screen.getByText('Every day')).toBeOnTheScreen();
  });

  it('hides the time and frequency when notification mode is manual', async () => {
    await renderSummary({ notificationMode: 'manual', time: '07:00' });

    expect(screen.queryByText('7:00 AM')).toBeNull();
  });

  it('has a single accessible label summarizing an enabled schedule', async () => {
    await renderSummary({ time: '07:00', frequency: [0, 1, 2, 3, 4, 5, 6], notificationMode: 'notification' });

    expect(screen.getByLabelText('Notifies at 7:00 AM, every day')).toBeOnTheScreen();
  });

  it('has a single accessible label for a manual schedule', async () => {
    await renderSummary({ notificationMode: 'manual' });

    expect(screen.getByLabelText('No notifications')).toBeOnTheScreen();
  });

  it('is not announced as an interactive control', async () => {
    await renderSummary();

    expect(screen.getByLabelText('Notifies at 7:00 AM, every day')).not.toHaveProp('accessibilityRole', 'button');
  });
});
