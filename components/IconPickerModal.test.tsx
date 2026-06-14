import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { IconPickerModal } from './IconPickerModal';

function renderModal(props: Partial<ComponentProps<typeof IconPickerModal>> = {}) {
  return render(
    <PaperProvider>
      <IconPickerModal visible selectedIconId="toothbrush" onSelect={jest.fn()} onDismiss={jest.fn()} {...props} />
    </PaperProvider>,
  );
}

describe('IconPickerModal', () => {
  it('renders nothing when not visible', async () => {
    await renderModal({ visible: false });

    expect(screen.queryByLabelText('Toothbrush icon')).toBeNull();
  });

  it('shows category headers and icons when visible', async () => {
    await renderModal();

    expect(screen.getByText('Hygiene')).toBeOnTheScreen();
    expect(screen.getByLabelText('Toothbrush icon')).toBeOnTheScreen();
  });

  it('marks the currently selected icon as selected', async () => {
    await renderModal({ selectedIconId: 'toothbrush' });

    expect(screen.getByLabelText('Toothbrush icon').props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByLabelText('Shower icon').props.accessibilityState).toMatchObject({ selected: false });
  });

  it('calls onSelect with the icon id when an icon is pressed', async () => {
    const onSelect = jest.fn();
    await renderModal({ onSelect });

    await fireEvent.press(screen.getByLabelText('Toothbrush icon'));

    expect(onSelect).toHaveBeenCalledWith('toothbrush');
  });

  describe('search', () => {
    it('filters icons by search query and hides category headers', async () => {
      await renderModal();

      await fireEvent.changeText(screen.getByPlaceholderText('Search icons'), 'teeth');

      expect(screen.getByLabelText('Toothbrush icon')).toBeOnTheScreen();
      expect(screen.queryByLabelText('Coffee icon')).toBeNull();
      expect(screen.queryByText('Hygiene')).toBeNull();
    });

    it('matches by category name', async () => {
      await renderModal();

      await fireEvent.changeText(screen.getByPlaceholderText('Search icons'), 'chores');

      expect(screen.getByLabelText('Broom icon')).toBeOnTheScreen();
    });
  });

  describe('dismissing', () => {
    it('calls onDismiss when the back action is pressed', async () => {
      const onDismiss = jest.fn();
      await renderModal({ onDismiss });

      await fireEvent.press(screen.getByLabelText('Close icon picker'));

      expect(onDismiss).toHaveBeenCalled();
    });
  });
});
